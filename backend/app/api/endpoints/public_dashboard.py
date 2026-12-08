"""
Tableau de bord public (portail, « Observatoire ») : les mêmes chiffres que le tableau de bord et la veille
de l'équipe, calculés par les mêmes fonctions, sans authentification.

Rien de ce qui pourrait diffuser une rumeur non vérifiée ou une donnée personnelle ne sort :
- les alertes et les signaux gardent leur référence, leur gravité, leur plateforme, leur source, leur
  audience et le score de l'IA, mais pas leur texte, leur lien, l'analyste ni le verdict en préparation ;
- les rapports récents sont uniquement les vérifications publiées ;
- pas de recherche dans le texte des signaux.

Les vues d'ensemble sont recalculées au plus toutes les 2 minutes (route publique).
"""

import time
from threading import Lock
from typing import Annotated, Any

from fastapi import APIRouter, Query
from sqlalchemy import func, select

from app.api.deps import DbSession
from app.api.endpoints import claims as claims_endpoint
from app.api.endpoints import dashboard
from app.api.endpoints.claims import SIGNAL_LOADING
from app.api.endpoints.settings import keyword_hits
from app.core.periods import Period
from app.models.alert import Alert
from app.models.claim import Claim
from app.models.fact_check import FactCheck
from app.models.settings import WatchKeyword
from app.models.source import Source
from app.schemas.alert import AlertOut
from app.schemas.claim import RiskLevel, SignalOut, SignalPage
from app.schemas.settings import KeywordOut
from app.services.signals import to_signal

router = APIRouter()

CACHE_SECONDS = 120
_cache: dict[str, tuple[float, Any]] = {}
_lock = Lock()


def _cached(key: str, build):
    with _lock:
        hit = _cache.get(key)
        if hit and time.monotonic() - hit[0] < CACHE_SECONDS:
            return hit[1]
    value = build()
    with _lock:
        _cache[key] = (time.monotonic(), value)
    return value


def clear_cache() -> None:
    with _lock:
        _cache.clear()


def public_alert(alert: AlertOut) -> AlertOut:
    """Alerte sans son texte ni le lien vers l'affirmation."""
    return alert.model_copy(update={"title": "", "message": "", "claim_id": ""})


def public_signal(signal: SignalOut) -> SignalOut:
    """Signal sans texte, lien, analyste, rapprochement ni verdict en préparation."""
    return signal.model_copy(
        update={
            "title": "",
            "claim_text": "",
            "url": None,
            "match": None,
            "prediction": None,
            "analyst": None,
            "verdict": None,
            "investigation_id": None,
        }
    )


@router.get("/dashboard/overview")
def public_overview(db: DbSession, period: Period = "24h") -> dict:
    """Vue d'ensemble du tableau de bord de l'équipe, version publique."""

    def build() -> dict:
        data = dashboard.dashboard_overview(db, None, period)
        published = db.scalars(
            select(FactCheck)
            .where(FactCheck.status == "published")
            .order_by(FactCheck.published_at.desc().nulls_last())
            .limit(3)
        ).all()
        return {
            **data,
            "priority_alert": public_alert(data["priority_alert"]) if data["priority_alert"] else None,
            "latest_alerts": [public_alert(alert) for alert in data["latest_alerts"]],
            "reports": [
                {
                    "id": item.id,
                    "slug": item.slug,
                    "title": item.title,
                    "status": item.status,
                    "verdict": item.verdict,
                    "thematique": item.thematique,
                    "author": (item.credits or {}).get("verifiedBy"),
                    "updated_at": item.published_at or item.updated_at,
                }
                for item in published
            ],
        }

    return _cached(f"overview:{period}", build)


@router.get("/dashboard/monitoring")
def public_monitoring(db: DbSession, period: Period = "24h") -> dict:
    """Chiffres de la page Veille de l'équipe, version publique."""

    def build() -> dict:
        data = dashboard.monitoring_overview(db, None, period)
        return {**data, "recent_analyses": [public_signal(item) for item in data["recent_analyses"]]}

    return _cached(f"monitoring:{period}", build)


@router.get("/dashboard/stats")
def public_stats(db: DbSession) -> dict:
    """Compteurs publics (sources actives, alertes ouvertes) ; les files de travail de l'équipe restent à 0."""

    def count(query) -> int:
        return db.scalar(query) or 0

    open_alerts = Alert.acknowledged.is_(False)
    return {
        "pending_accounts": 0,
        "active_sources": count(select(func.count(Source.id)).where(Source.active.is_(True))),
        "open_investigations": 0,
        "active_alerts": count(select(func.count(Alert.id)).where(open_alerts)),
        "high_alerts": count(
            select(func.count(Alert.id)).where(open_alerts, Alert.risk_level.in_(dashboard.PRIORITY_RISKS))
        ),
        "pending_claims": 0,
        "fact_checks_awaiting_edition": 0,
        "fact_checks_awaiting_chief": 0,
        "new_submissions": 0,
        "new_error_reports": 0,
        "new_topic_suggestions": 0,
    }


@router.get("/dashboard/keywords", response_model=list[KeywordOut])
def public_keywords(db: DbSession, period: Period = "24h") -> list[KeywordOut]:
    """Mots-clés suivis par la veille et nombre de contenus qui les citent."""

    def build() -> list[KeywordOut]:
        keywords = db.scalars(select(WatchKeyword).where(WatchKeyword.active.is_(True))).all()
        return sorted(keyword_hits(db, list(keywords), period), key=lambda item: -item.hits)

    return _cached(f"keywords:{period}", build)


@router.get("/dashboard/signals", response_model=SignalPage)
def public_signals(
    db: DbSession,
    risk: RiskLevel | None = None,
    platform: Annotated[str | None, Query(max_length=50)] = None,
    limit: Annotated[int, Query(ge=1, le=30)] = 30,
) -> SignalPage:
    """Derniers signaux de la veille, sans leur texte (pas de recherche dans le texte)."""
    args = (None, None, risk, platform, None, None, None)
    rows = db.scalars(
        claims_endpoint._filters(select(Claim), *args)
        .options(*SIGNAL_LOADING)
        .order_by(Claim.created_at.desc())
        .limit(limit)
    ).all()
    total = db.scalar(claims_endpoint._filters(select(func.count(Claim.id)), *args)) or 0
    return SignalPage(
        items=[public_signal(to_signal(claim)) for claim in rows],
        total=total,
        risk_counts=claims_endpoint.risk_counts(db, None, None, None, platform, None, None, None),
    )
