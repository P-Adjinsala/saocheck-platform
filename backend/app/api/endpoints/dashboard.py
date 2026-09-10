from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models.alert import Alert
from app.models.ai_analysis import AIAnalysis
from app.models.claim import Claim
from app.models.content import Content
from app.models.fact_check import FactCheck
from app.models.investigation import Investigation
from app.models.source import Source
from app.models.user import User

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/stats")
def dashboard_stats(db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    active_sources = db.scalar(select(func.count()).select_from(Source).where(Source.active.is_(True))) or 0
    contents = db.scalar(select(func.count()).select_from(Content)) or 0
    pending_claims = db.scalar(select(func.count()).select_from(Claim).where(Claim.status == "pending")) or 0
    suspicious_claims = db.scalar(
        select(func.count()).select_from(Claim).where(Claim.risk_level.in_(["high", "critical"]))
    ) or 0
    open_investigations = db.scalar(
        select(func.count()).select_from(Investigation).where(Investigation.status != "closed")
    ) or 0
    active_alerts = db.scalar(
        select(func.count()).select_from(Alert).where(Alert.acknowledged.is_(False))
    ) or 0
    high_alerts = db.scalar(
        select(func.count()).select_from(Alert).where(
            Alert.acknowledged.is_(False), Alert.risk_level.in_(["high", "critical"])
        )
    ) or 0
    fact_checks = db.scalar(select(func.count()).select_from(FactCheck)) or 0
    avg_confidence = db.scalar(select(func.avg(AIAnalysis.confidence)))

    alerts = db.scalars(select(Alert).order_by(Alert.created_at.desc()).limit(5)).all()
    latest_alerts = [
        {
            "id": alert.id,
            "claim_id": alert.claim_id,
            "title": alert.title,
            "message": alert.message,
            "risk_level": alert.risk_level,
            "acknowledged": alert.acknowledged,
            "created_at": alert.created_at,
        }
        for alert in alerts
    ]

    return {
        "active_sources": active_sources,
        "contents": contents,
        "pending_claims": pending_claims,
        "suspicious_claims": suspicious_claims,
        "open_investigations": open_investigations,
        "active_alerts": active_alerts,
        "high_alerts": high_alerts,
        "fact_checks": fact_checks,
        "avg_ai_confidence": round(float(avg_confidence), 4) if avg_confidence is not None else None,
        "latest_alerts": latest_alerts,
    }
