"""Présentation d'une affirmation dans la veille et le tableau de bord (forme SignalOut)."""

from app.models.claim import Claim
from app.schemas.claim import SignalMatch, SignalOut

TITLE_LENGTH = 140


def short_title(claim: Claim) -> str:
    if claim.title:
        return claim.title
    text = " ".join(claim.claim_text.split())
    return text if len(text) <= TITLE_LENGTH else f"{text[: TITLE_LENGTH - 1].rstrip()}…"


def strong_match(details: dict | None) -> SignalMatch | None:
    """Premier rapprochement « déjà vérifié » de l'analyse automatique, s'il y en a un."""
    for item in (details or {}).get("matches", []):
        if item.get("level") == "strong" and item.get("type") != "claim":
            return SignalMatch.model_validate(item)
    return None


def to_signal(claim: Claim) -> SignalOut:
    content = claim.content
    analysis = claim.ai_analyses[-1] if claim.ai_analyses else None
    investigation = max(claim.investigations, key=lambda item: item.created_at) if claim.investigations else None
    published = next((item for item in claim.fact_checks if item.status == "published"), None)
    verdict = (published.verdict if published else None) or (investigation.verdict if investigation else None)
    if investigation and investigation.assignee:
        analyst = investigation.assignee.full_name
    elif claim.creator:
        analyst = claim.creator.full_name
    else:
        analyst = analysis.model if analysis else None
    return SignalOut(
        id=claim.id,
        reference=claim.reference,
        title=short_title(claim),
        claim_text=claim.claim_text,
        thematique=claim.thematique,
        platform=claim.platform or (content.source.platform if content else None),
        source_name=content.source.name if content else None,
        url=claim.source_url or (content.url if content else None),
        origin=claim.origin,
        status=claim.status,
        risk_level=claim.risk_level,
        shares=content.shares if content else None,
        views=content.views if content else None,
        confidence=analysis.confidence if analysis else None,
        prediction=analysis.prediction if analysis else None,
        match=strong_match(analysis.details) if analysis else None,
        verdict=verdict,
        analyst=analyst,
        investigation_id=investigation.id if investigation else None,
        created_at=claim.created_at,
    )
