"""
Alertes : affirmations à risque signalées à toute l'équipe.

Une alerte est levée par un membre de l'équipe (depuis la veille) ou par l'analyse automatique ;
elle reste active tant que personne ne l'a prise en charge (« acknowledged »).
"""

from typing import Annotated

from fastapi import APIRouter, HTTPException, Query, status
from sqlalchemy import Select, func, or_, select
from sqlalchemy.orm import selectinload

from app.api.deps import CurrentUser, DbSession, PageParams
from app.core.periods import Period, now, period_start
from app.models.alert import Alert
from app.models.claim import Claim
from app.models.content import Content
from app.schemas.alert import AlertCreate, AlertOut, AlertPage, AlertUpdate
from app.schemas.claim import RiskLevel
from app.services.signals import short_title

router = APIRouter()

LOADING = (
    selectinload(Alert.claim).selectinload(Claim.content).selectinload(Content.source),
    selectinload(Alert.claim).selectinload(Claim.ai_analyses),
)


def to_alert_out(alert: Alert) -> AlertOut:
    claim = alert.claim
    content = claim.content
    analysis = claim.ai_analyses[-1] if claim.ai_analyses else None
    return AlertOut(
        id=alert.id,
        reference=alert.reference,
        claim_id=claim.id,
        claim_reference=claim.reference,
        risk_level=alert.risk_level,
        title=alert.title,
        message=alert.message,
        platform=claim.platform or (content.source.platform if content else None),
        source_name=content.source.name if content else None,
        confidence=analysis.confidence if analysis else None,
        acknowledged=alert.acknowledged,
        acknowledged_at=alert.acknowledged_at,
        created_at=alert.created_at,
    )


def _filters(
    query: Select, q: str | None, risk: RiskLevel | None, acknowledged: bool | None, period: Period | None
) -> Select:
    if q and q.strip():
        pattern = f"%{q.strip()}%"
        query = query.where(or_(Alert.title.ilike(pattern), Alert.message.ilike(pattern)))
    if risk:
        query = query.where(Alert.risk_level == risk)
    if acknowledged is not None:
        query = query.where(Alert.acknowledged.is_(acknowledged))
    if period:
        query = query.where(Alert.created_at >= period_start(period))
    return query


@router.get("", response_model=AlertPage)
def list_alerts(
    db: DbSession,
    _: CurrentUser,
    page: PageParams,
    q: Annotated[str | None, Query(max_length=100)] = None,
    risk: RiskLevel | None = None,
    acknowledged: bool | None = None,
    period: Period | None = None,
) -> AlertPage:
    """Alertes de la plus récente à la plus ancienne ; `acknowledged=false` pour les alertes actives."""
    alerts = (
        db.scalars(
            _filters(select(Alert), q, risk, acknowledged, period)
            .options(*LOADING)
            .order_by(Alert.created_at.desc())
            .limit(page.limit)
            .offset(page.offset)
        )
        .unique()
        .all()
    )
    total = db.scalar(_filters(select(func.count(Alert.id)), q, risk, acknowledged, period)) or 0
    return AlertPage(items=[to_alert_out(alert) for alert in alerts], total=total)


@router.post("", response_model=AlertOut, status_code=status.HTTP_201_CREATED)
def create_alert(payload: AlertCreate, db: DbSession, user: CurrentUser) -> AlertOut:
    claim = db.get(Claim, payload.claim_id)
    if claim is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Affirmation introuvable")
    alert = Alert(
        claim=claim,
        risk_level=payload.risk_level,
        title=(payload.title or short_title(claim))[:255],
        message=payload.message.strip(),
        created_by=user.id,
    )
    # Le niveau de risque de l'affirmation suit l'alerte la plus grave.
    order = ["low", "medium", "high", "critical"]
    if order.index(payload.risk_level) > order.index(claim.risk_level if claim.risk_level in order else "low"):
        claim.risk_level = payload.risk_level
    db.add(alert)
    db.commit()
    db.refresh(alert)
    return to_alert_out(alert)


@router.patch("/{alert_id}", response_model=AlertOut)
def update_alert(alert_id: str, payload: AlertUpdate, db: DbSession, user: CurrentUser) -> AlertOut:
    """Prise en charge d'une alerte (ou réouverture)."""
    alert = db.get(Alert, alert_id)
    if alert is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Alerte introuvable")
    alert.acknowledged = payload.acknowledged
    alert.acknowledged_by = user.id if payload.acknowledged else None
    alert.acknowledged_at = now() if payload.acknowledged else None
    db.commit()
    db.refresh(alert)
    return to_alert_out(alert)
