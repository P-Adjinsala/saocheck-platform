"""
Chiffres du tableau de bord (page d'accueil de l'équipe) et de la veille.

Toutes les valeurs sont calculées sur la période choisie (24 h, 7 jours, 30 jours) à partir des données
réelles : contenus collectés, affirmations, alertes, analyses automatiques, fact-checks, sources.
"""

from fastapi import APIRouter
from sqlalchemy import case, func, select

from app.api.deps import CurrentUser, DbSession
from app.api.endpoints.alerts import LOADING as ALERT_LOADING
from app.api.endpoints.alerts import to_alert_out
from app.api.endpoints.claims import SIGNAL_LOADING
from app.api.endpoints.settings import keyword_hits
from app.core.periods import (
    Period,
    bucket_index,
    bucket_starts,
    day_starts,
    percent_change,
    period_start,
    previous_window,
)
from app.models.ai_analysis import AIAnalysis
from app.models.alert import Alert
from app.models.claim import Claim
from app.models.content import Content
from app.models.fact_check import FactCheck
from app.models.investigation import Investigation
from app.models.public_inputs import ErrorReport, PublicSubmission, TopicSuggestion
from app.models.settings import WatchKeyword
from app.models.source import Source
from app.models.user import User
from app.services.signals import to_signal

router = APIRouter()

PRIORITY_RISKS = ("high", "critical")


def utc_day(column):
    """Jour (UTC) d'une date, quel que soit le fuseau de la session PostgreSQL."""
    return func.date_trunc("day", func.timezone("UTC", column))


RISK_ORDER = case({"critical": 0, "high": 1, "medium": 2, "low": 3}, value=Alert.risk_level, else_=4)


def _count(db: DbSession, query) -> int:
    return db.scalar(query) or 0


def _confidence_split(db: DbSession, start) -> dict:
    """Confiance moyenne des analyses automatiques et répartition élevée / moyenne / faible (en %)."""
    row = db.execute(
        select(
            func.avg(AIAnalysis.confidence),
            func.count(AIAnalysis.id),
            func.count(AIAnalysis.id).filter(AIAnalysis.confidence >= 0.8),
            func.count(AIAnalysis.id).filter(AIAnalysis.confidence >= 0.5, AIAnalysis.confidence < 0.8),
        ).where(AIAnalysis.created_at >= start, AIAnalysis.confidence.is_not(None))
    ).one()
    average, total, high, medium = row
    if not total:
        return {"average": None, "high": 0, "medium": 0, "low": 0, "count": 0}
    high_share = round(high / total * 100)
    medium_share = round(medium / total * 100)
    return {
        "average": round(float(average), 4),
        "high": high_share,
        "medium": medium_share,
        "low": max(0, 100 - high_share - medium_share),
        "count": total,
    }


@router.get("/stats")
def dashboard_stats(db: DbSession, user: CurrentUser) -> dict:
    """Compteurs simples (badges du menu, circuit éditorial, messages du public, comptes à valider)."""
    # Comptes en attente : utiles seulement aux administrateurs, qui seuls peuvent les valider.
    pending_accounts = (
        _count(db, select(func.count(User.id)).where(User.status == "pending")) if user.role == "administrator" else 0
    )
    return {
        "pending_accounts": pending_accounts,
        "active_sources": _count(db, select(func.count(Source.id)).where(Source.active.is_(True))),
        "contents": _count(db, select(func.count(Content.id))),
        "pending_claims": _count(db, select(func.count(Claim.id)).where(Claim.status == "pending")),
        "suspicious_claims": _count(db, select(func.count(Claim.id)).where(Claim.risk_level.in_(PRIORITY_RISKS))),
        "open_investigations": _count(db, select(func.count(Investigation.id)).where(Investigation.status != "closed")),
        "active_alerts": _count(db, select(func.count(Alert.id)).where(Alert.acknowledged.is_(False))),
        "high_alerts": _count(
            db, select(func.count(Alert.id)).where(Alert.acknowledged.is_(False), Alert.risk_level.in_(PRIORITY_RISKS))
        ),
        "fact_checks": _count(db, select(func.count(FactCheck.id)).where(FactCheck.status == "published")),
        "fact_checks_awaiting_edition": _count(
            db, select(func.count(FactCheck.id)).where(FactCheck.status == "edition")
        ),
        "fact_checks_awaiting_chief": _count(
            db, select(func.count(FactCheck.id)).where(FactCheck.status == "chief_review")
        ),
        "new_submissions": _count(db, select(func.count(PublicSubmission.id)).where(PublicSubmission.status == "new")),
        "new_error_reports": _count(db, select(func.count(ErrorReport.id)).where(ErrorReport.status == "new")),
        "new_topic_suggestions": _count(
            db, select(func.count(TopicSuggestion.id)).where(TopicSuggestion.status == "new")
        ),
    }


@router.get("/overview")
def dashboard_overview(db: DbSession, _: CurrentUser, period: Period = "24h") -> dict:
    start = period_start(period)
    previous_start, previous_end = previous_window(period)

    contents = _count(db, select(func.count(Content.id)).where(Content.created_at >= start))
    previous_contents = _count(
        db,
        select(func.count(Content.id)).where(Content.created_at >= previous_start, Content.created_at < previous_end),
    )
    claims = _count(db, select(func.count(Claim.id)).where(Claim.created_at >= start))

    # Affirmations détectées par jour sur les 7 derniers jours (indépendant de la période).
    days = day_starts(7)
    rows = db.execute(
        select(utc_day(Claim.created_at), func.count(Claim.id))
        .where(Claim.created_at >= days[0])
        .group_by(utc_day(Claim.created_at))
    ).all()
    per_day = {moment.date(): count for moment, count in rows}
    weekly = [{"date": day.date().isoformat(), "count": per_day.get(day.date(), 0)} for day in days]

    active_alerts = db.scalars(
        select(Alert)
        .where(Alert.acknowledged.is_(False))
        .options(*ALERT_LOADING)
        .order_by(RISK_ORDER, Alert.created_at.desc())
        .limit(1)
    ).first()
    latest_alerts = db.scalars(
        select(Alert)
        .where(Alert.created_at >= start)
        .options(*ALERT_LOADING)
        .order_by(Alert.created_at.desc())
        .limit(20)
    ).all()

    reports = db.scalars(select(FactCheck).order_by(FactCheck.updated_at.desc()).limit(3)).unique().all()
    sources = db.scalars(
        select(Source).order_by(Source.active.desc(), Source.last_checked_at.desc().nulls_last()).limit(4)
    ).all()

    return {
        "period": period,
        "contents": {"value": contents, "change": percent_change(contents, previous_contents)},
        "claims": {"value": claims, "share": round(claims / contents * 100, 1) if contents else None},
        "alerts": {
            "active": _count(db, select(func.count(Alert.id)).where(Alert.acknowledged.is_(False))),
            "high": _count(
                db,
                select(func.count(Alert.id)).where(Alert.acknowledged.is_(False), Alert.risk_level.in_(PRIORITY_RISKS)),
            ),
        },
        "confidence": _confidence_split(db, start),
        "weekly": weekly,
        "priority_alert": to_alert_out(active_alerts) if active_alerts else None,
        "latest_alerts": [to_alert_out(alert) for alert in latest_alerts],
        "reports": [
            {
                "id": item.id,
                "title": item.title,
                "status": item.status,
                "verdict": item.verdict,
                "thematique": item.thematique,
                "author": item.author.full_name if item.author else (item.credits or {}).get("verifiedBy"),
                "updated_at": item.updated_at,
            }
            for item in reports
        ],
        "sources": [
            {"id": s.id, "name": s.name, "platform": s.platform, "active": s.active, "last_status": s.last_status}
            for s in sources
        ],
    }


@router.get("/monitoring")
def monitoring_overview(db: DbSession, _: CurrentUser, period: Period = "24h") -> dict:
    """Chiffres de la page Veille."""
    start = period_start(period)
    previous_start, previous_end = previous_window(period)
    in_period = Claim.created_at >= start

    risk_totals = dict(
        db.execute(select(Claim.risk_level, func.count(Claim.id)).where(in_period).group_by(Claim.risk_level)).all()
    )

    # Volume par tranche (7 tranches égales) : total et part prioritaire.
    starts = bucket_starts(period)
    trend = [{"start": moment, "total": 0, "priority": 0} for moment in starts]
    for created_at, risk in db.execute(select(Claim.created_at, Claim.risk_level).where(in_period)).all():
        index = bucket_index(created_at, starts)
        if index is not None:
            trend[index]["total"] += 1
            trend[index]["priority"] += risk in PRIORITY_RISKS

    platform = func.coalesce(Claim.platform, "other")
    current = dict(db.execute(select(platform, func.count(Claim.id)).where(in_period).group_by(platform)).all())
    previous = dict(
        db.execute(
            select(platform, func.count(Claim.id))
            .where(Claim.created_at >= previous_start, Claim.created_at < previous_end)
            .group_by(platform)
        ).all()
    )
    total = sum(current.values())
    platforms = sorted(
        (
            {
                "platform": name,
                "volume": volume,
                "share": round(volume / total * 100, 1) if total else 0,
                "change": percent_change(volume, previous.get(name, 0)),
            }
            for name, volume in current.items()
        ),
        key=lambda item: -item["volume"],
    )

    # Évolution sur 7 jours des trois plateformes les plus actives.
    days = day_starts(7)
    day = utc_day(Claim.created_at)
    daily = db.execute(
        select(platform, day, func.count(Claim.id)).where(Claim.created_at >= days[0]).group_by(platform, day)
    ).all()
    per_platform: dict[str, dict] = {}
    for name, moment, count in daily:
        per_platform.setdefault(name, {})[moment.date()] = count
    top = sorted(per_platform, key=lambda name: -sum(per_platform[name].values()))[:3]
    weekly_by_platform = [
        {"platform": name, "values": [per_platform[name].get(moment.date(), 0) for moment in days]} for name in top
    ]

    by_thematique = [
        {"thematique": key, "value": value}
        for key, value in db.execute(
            select(Claim.thematique, func.count(Claim.id))
            .where(in_period, Claim.thematique.is_not(None))
            .group_by(Claim.thematique)
            .order_by(func.count(Claim.id).desc())
            .limit(8)
        ).all()
    ]

    analysed = select(Investigation.claim_id).union(select(AIAnalysis.claim_id))
    recent = db.scalars(
        select(Claim).where(Claim.id.in_(analysed)).options(*SIGNAL_LOADING).order_by(Claim.updated_at.desc()).limit(5)
    ).all()

    keywords = db.scalars(select(WatchKeyword).where(WatchKeyword.active.is_(True))).all()
    top_keywords = sorted(keyword_hits(db, list(keywords), period), key=lambda item: -item.hits)[:4]

    return {
        "period": period,
        "risk_totals": {level: risk_totals.get(level, 0) for level in ("critical", "high", "medium", "low")},
        "trend": trend,
        "platforms": platforms,
        "weekly_days": [moment.date().isoformat() for moment in days],
        "weekly_by_platform": weekly_by_platform,
        "by_thematique": by_thematique,
        "recent_analyses": [to_signal(claim) for claim in recent],
        "processing": {
            "detected": _count(db, select(func.count(Content.id)).where(Content.created_at >= start)),
            "analysed": _count(db, select(func.count(AIAnalysis.id)).where(AIAnalysis.created_at >= start)),
            "in_progress": _count(db, select(func.count(Investigation.id)).where(Investigation.status != "closed")),
            "confirmed": _count(
                db, select(func.count(Claim.id)).where(Claim.status == "verified", Claim.updated_at >= start)
            ),
            "dismissed": _count(
                db, select(func.count(Claim.id)).where(Claim.status == "dismissed", Claim.updated_at >= start)
            ),
        },
        "keywords": top_keywords,
    }
