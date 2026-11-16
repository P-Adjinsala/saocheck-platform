"""
Analyse automatique (étape 4c) : vérifications similaires, type de manipulation, thématique, verdict suggéré.

L'analyse d'une affirmation est enregistrée (table ai_analyses) ; la recherche de similaires peut aussi
être lancée sur un texte libre, pendant la saisie dans l'outil d'investigation.
"""

from fastapi import APIRouter, HTTPException, status
from sqlalchemy import exists, func, select

from app.ai.analysis import analyze_claim, find_similar, latest_analysis
from app.ai.classifiers import get_classifiers, reset_classifiers
from app.ai.encoders import get_encoder, thresholds
from app.ai.index import get_index, reset_index
from app.api.deps import AdminUser, CurrentUser, DbSession
from app.models.ai_analysis import AIAnalysis
from app.models.claim import Claim
from app.schemas.ai import (
    AIStatus,
    AnalysisOut,
    BatchResult,
    KnowledgeHitOut,
    KnowledgeRequest,
    KnowledgeResponse,
    SimilarItem,
    SimilarRequest,
)
from app.services import cfa_knowledge
from app.services.platform_settings import get_platform_settings

router = APIRouter()

BATCH_LIMIT = 100


def to_out(analysis: AIAnalysis) -> AnalysisOut:
    return AnalysisOut.model_validate(
        {**analysis.details, "id": analysis.id, "claim_id": analysis.claim_id, "created_at": analysis.created_at}
    )


def _claim_or_404(db: DbSession, claim_id: str) -> Claim:
    claim = db.get(Claim, claim_id)
    if claim is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Affirmation introuvable")
    return claim


def _pending_query():
    return select(Claim).where(~exists().where(AIAnalysis.claim_id == Claim.id))


@router.get("/status", response_model=AIStatus)
def ai_status(db: DbSession, _: CurrentUser) -> AIStatus:
    encoder = get_encoder()
    classifiers = get_classifiers()
    platform = get_platform_settings(db)
    limits = thresholds()
    return AIStatus(
        encoder=encoder.name,
        degraded=encoder.degraded,
        detail=encoder.detail,
        thresholds={"related": limits.related, "strong": limits.strong},
        indexed=get_index(db).counts(),
        classifiers=classifiers.summary() if classifiers else None,
        analysed_claims=db.scalar(select(func.count(func.distinct(AIAnalysis.claim_id)))) or 0,
        pending_claims=db.scalar(select(func.count()).select_from(_pending_query().subquery())) or 0,
        ai_enabled=platform.ai_enabled,
        ai_verdict_enabled=platform.ai_verdict_enabled,
        knowledge_base=cfa_knowledge.enabled(),
    )


@router.post("/similar", response_model=list[SimilarItem])
def similar(payload: SimilarRequest, db: DbSession, _: CurrentUser) -> list[dict]:
    """Vérifications et signaux proches d'un texte (rien n'est enregistré)."""
    return find_similar(db, payload.text, payload.exclude_claim_id, payload.limit)


@router.post("/knowledge", response_model=KnowledgeResponse)
def knowledge(payload: KnowledgeRequest, _: CurrentUser) -> KnowledgeResponse:
    """Passages proches dans la base de connaissances SaoCheck de la Sandbox CfA (fact-checks, base de référence)."""
    if not cfa_knowledge.enabled():
        return KnowledgeResponse(enabled=False, available=False, results=[])
    hits = cfa_knowledge.search(payload.text, payload.limit)
    if hits is None:
        return KnowledgeResponse(enabled=True, available=False, results=[])
    return KnowledgeResponse(enabled=True, available=True, results=[KnowledgeHitOut(**hit.__dict__) for hit in hits])


@router.get("/claims/{claim_id}/analysis", response_model=AnalysisOut)
def get_analysis(claim_id: str, db: DbSession, _: CurrentUser) -> AnalysisOut:
    analysis = latest_analysis(_claim_or_404(db, claim_id))
    if analysis is None or not analysis.details:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Aucune analyse pour cette affirmation")
    return to_out(analysis)


@router.post("/claims/{claim_id}/analysis", response_model=AnalysisOut, status_code=status.HTTP_201_CREATED)
def run_analysis(claim_id: str, db: DbSession, _: CurrentUser) -> AnalysisOut:
    """Analyse (ou réanalyse) une affirmation, même si l'analyse automatique est désactivée."""
    return to_out(analyze_claim(db, _claim_or_404(db, claim_id)))


@router.post("/reindex", response_model=AIStatus)
def reindex(db: DbSession, user: AdminUser) -> AIStatus:
    """Recharge les classifieurs et reconstruit l'index (après un import ou un entraînement)."""
    reset_classifiers()
    reset_index()
    get_index(db)
    return ai_status(db, user)


@router.post("/analyze-pending", response_model=BatchResult)
def analyze_pending(db: DbSession, _: AdminUser) -> BatchResult:
    """Analyse les affirmations jamais analysées, par lots de 100 (à relancer s'il en reste)."""
    claims = db.scalars(_pending_query().order_by(Claim.created_at.desc()).limit(BATCH_LIMIT)).all()
    for claim in claims:
        analyze_claim(db, claim)
    remaining = db.scalar(select(func.count()).select_from(_pending_query().subquery())) or 0
    return BatchResult(analysed=len(claims), remaining=remaining)
