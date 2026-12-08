"""
Affirmations à vérifier (« signaux » de la veille).

La liste renvoie la forme SignalOut : audience du contenu, dernière analyse automatique, verdict.
"""

from typing import Annotated

from fastapi import APIRouter, BackgroundTasks, HTTPException, Query, status
from sqlalchemy import Select, func, or_, select
from sqlalchemy.orm import Session, selectinload

from app.ai.analysis import analyze_in_background
from app.api.deps import CurrentUser, DbSession, PageParams
from app.core.editorial import Thematique
from app.core.periods import Period, period_start
from app.models.claim import Claim
from app.models.content import Content
from app.models.investigation import Investigation
from app.schemas.claim import (
    ClaimCreate,
    ClaimOrigin,
    ClaimOut,
    ClaimStatus,
    ClaimUpdate,
    RiskLevel,
    SignalOut,
    SignalPage,
)
from app.services.signals import to_signal

router = APIRouter()

SIGNAL_LOADING = (
    selectinload(Claim.content).selectinload(Content.source),
    selectinload(Claim.ai_analyses),
    selectinload(Claim.investigations).selectinload(Investigation.assignee),
    selectinload(Claim.fact_checks),
    selectinload(Claim.creator),
)


def _get_claim_or_404(db: DbSession, claim_id: str) -> Claim:
    claim = db.get(Claim, claim_id)
    if claim is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Affirmation introuvable")
    return claim


def _filters(
    query: Select,
    q: str | None,
    status_filter: ClaimStatus | None,
    risk: RiskLevel | None,
    platform: str | None,
    origin: ClaimOrigin | None,
    thematique: Thematique | None,
    period: Period | None,
) -> Select:
    if q and q.strip():
        pattern = f"%{q.strip()}%"
        reference = q.strip().upper().removeprefix("SIG-").lstrip("0")
        conditions = [Claim.title.ilike(pattern), Claim.claim_text.ilike(pattern)]
        if reference.isdigit():
            conditions.append(Claim.number == int(reference))
        query = query.where(or_(*conditions))
    if status_filter:
        query = query.where(Claim.status == status_filter)
    if risk:
        query = query.where(Claim.risk_level == risk)
    if platform:
        query = query.where(Claim.platform == platform)
    if origin:
        query = query.where(Claim.origin == origin)
    if thematique:
        query = query.where(Claim.thematique == thematique)
    if period:
        query = query.where(Claim.created_at >= period_start(period))
    return query


def risk_counts(db: Session, *args) -> dict[str, int]:
    """Signaux par niveau de risque pour les filtres donnés (le filtre de risque doit être None)."""
    rows = db.execute(
        _filters(select(Claim.risk_level, func.count(Claim.id)), *args).group_by(Claim.risk_level)
    ).all()
    found = dict(rows)
    return {level: found.get(level, 0) for level in ("critical", "high", "medium", "low")}


@router.post("", response_model=ClaimOut, status_code=status.HTTP_201_CREATED)
def create_claim(payload: ClaimCreate, db: DbSession, current_user: CurrentUser, background: BackgroundTasks) -> Claim:
    """Enregistre une affirmation à vérifier (page « Soumettre un fait », veille)."""
    content = db.get(Content, payload.content_id) if payload.content_id else None
    if payload.content_id and content is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Contenu source introuvable")
    values = payload.model_dump(mode="json")
    if values.get("title"):
        values["title"] = values["title"].strip()
    if content is not None and not values.get("platform"):
        values["platform"] = content.source.platform
    claim = Claim(**values, created_by=current_user.id)
    db.add(claim)
    db.commit()
    db.refresh(claim)
    background.add_task(analyze_in_background, claim.id)  # après la réponse, si l'analyse automatique est active
    return claim


@router.get("", response_model=SignalPage)
def list_claims(
    db: DbSession,
    _: CurrentUser,
    page: PageParams,
    q: Annotated[str | None, Query(max_length=100, description="Texte ou référence (SIG-0042)")] = None,
    status_filter: Annotated[ClaimStatus | None, Query(alias="status")] = None,
    risk: RiskLevel | None = None,
    platform: Annotated[str | None, Query(max_length=50)] = None,
    origin: ClaimOrigin | None = None,
    thematique: Thematique | None = None,
    period: Period | None = None,
) -> SignalPage:
    """Affirmations les plus récentes d'abord, avec les filtres de la veille."""
    args = (q, status_filter, risk, platform, origin, thematique, period)
    claims = db.scalars(
        _filters(select(Claim), *args)
        .options(*SIGNAL_LOADING)
        .order_by(Claim.created_at.desc())
        .limit(page.limit)
        .offset(page.offset)
    ).all()
    total = db.scalar(_filters(select(func.count(Claim.id)), *args)) or 0
    return SignalPage(
        items=[to_signal(claim) for claim in claims],
        total=total,
        risk_counts=risk_counts(db, q, status_filter, None, platform, origin, thematique, period),
    )


@router.get("/{claim_id}", response_model=ClaimOut)
def get_claim(claim_id: str, db: DbSession, _: CurrentUser) -> Claim:
    return _get_claim_or_404(db, claim_id)


@router.get("/{claim_id}/signal", response_model=SignalOut)
def get_signal(claim_id: str, db: DbSession, _: CurrentUser) -> SignalOut:
    claim = db.scalar(select(Claim).where(Claim.id == claim_id).options(*SIGNAL_LOADING))
    if claim is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Affirmation introuvable")
    return to_signal(claim)


@router.patch("/{claim_id}", response_model=ClaimOut)
def update_claim(claim_id: str, payload: ClaimUpdate, db: DbSession, _: CurrentUser) -> Claim:
    claim = _get_claim_or_404(db, claim_id)
    for field, value in payload.model_dump(exclude_unset=True, exclude_none=True).items():
        setattr(claim, field, value)
    db.commit()
    db.refresh(claim)
    return claim
