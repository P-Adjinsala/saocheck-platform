"""
Analyse automatique d'une affirmation : les trois briques réunies.

1. Vérifications similaires : claims de référence, fact-checks publiés et autres signaux.
2. Type de manipulation et thématique probables.
3. Verdict suggéré : seulement si le modèle a été jugé fiable ET activé par l'administration.

L'analyse n'écrit jamais de verdict : elle propose, l'équipe décide.
"""

import logging
from typing import Any

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.ai.classifiers import get_classifiers
from app.ai.encoders import get_encoder, thresholds
from app.ai.index import Match, get_index
from app.ai.labels import MANIPULATION_TYPES, THEMATIQUE_LABELS, VERDICT_GROUP_LABELS
from app.core.database import SessionLocal
from app.core.editorial import VERDICT_LABELS
from app.models.ai_analysis import AIAnalysis
from app.models.claim import Claim
from app.models.fact_check import FactCheck
from app.models.reference_claim import ReferenceClaim
from app.services.platform_settings import get_platform_settings
from app.services.signals import short_title

logger = logging.getLogger(__name__)

MATCH_LIMIT = 5
EXCERPT = 220


def _excerpt(text: str) -> str:
    text = " ".join(text.split())
    return text if len(text) <= EXCERPT else f"{text[: EXCERPT - 1].rstrip()}…"


def _verdict_label(key: str | None) -> str | None:
    return VERDICT_LABELS["fr"].get(key) if key else None


def describe_matches(db: Session, matches: list[Match]) -> list[dict[str, Any]]:
    """Fiches affichables des éléments retrouvés, dans l'ordre de similarité."""
    strong = thresholds().strong
    ids: dict[str, list[str]] = {"reference": [], "fact_check": [], "claim": []}
    for match in matches:
        ids[match.item_type].append(match.item_id)

    references = (
        {item.id: item for item in db.scalars(select(ReferenceClaim).where(ReferenceClaim.id.in_(ids["reference"])))}
        if ids["reference"]
        else {}
    )
    fact_checks = (
        {item.id: item for item in db.scalars(select(FactCheck).where(FactCheck.id.in_(ids["fact_check"])))}
        if ids["fact_check"]
        else {}
    )
    claims = (
        {item.id: item for item in db.scalars(select(Claim).where(Claim.id.in_(ids["claim"])))} if ids["claim"] else {}
    )

    cards: list[dict[str, Any]] = []
    for match in matches:
        card: dict[str, Any] = {
            "type": match.item_type,
            "id": match.item_id,
            "similarity": match.similarity,
            "level": "strong" if match.similarity >= strong else "related",
        }
        if match.item_type == "reference" and (reference := references.get(match.item_id)):
            card |= {
                "reference": reference.external_id,
                "title": _excerpt(reference.claim_text),
                "verdict": reference.verdict,
                "verdict_label": _verdict_label(reference.verdict) or reference.verdict_label,
                "source": reference.platform,
                "country": reference.country,
                "date": reference.reviewed_on.isoformat() if reference.reviewed_on else None,
                "url": reference.url,
                "link": None,
            }
        elif match.item_type == "fact_check" and (fact_check := fact_checks.get(match.item_id)):
            card |= {
                "reference": None,
                "title": fact_check.title,
                "verdict": fact_check.verdict,
                "verdict_label": _verdict_label(fact_check.verdict),
                "source": "SaoCheck",
                "country": None,
                "date": fact_check.published_at.date().isoformat() if fact_check.published_at else None,
                "url": None,
                "link": f"/verifications/{fact_check.slug}",
            }
        elif match.item_type == "claim" and (claim := claims.get(match.item_id)):
            investigation = (
                max(claim.investigations, key=lambda item: item.created_at) if claim.investigations else None
            )
            verdict = investigation.verdict if investigation else None
            card |= {
                "reference": claim.reference,
                "title": short_title(claim),
                "verdict": verdict,
                "verdict_label": _verdict_label(verdict),
                "source": "Veille SaoCheck",
                "country": None,
                "date": claim.created_at.date().isoformat(),
                "url": claim.source_url,
                "link": f"/investigations?id={investigation.id}"
                if investigation
                else f"/investigations?claim={claim.id}",
                "status": claim.status,
            }
        else:
            continue  # supprimé entre-temps
        cards.append(card)
    return cards


def find_similar(db: Session, text: str, exclude_claim_id: str | None = None, limit: int = MATCH_LIMIT) -> list[dict]:
    exclude = {("claim", exclude_claim_id)} if exclude_claim_id else None
    matches = get_index(db).search(text, limit=limit, minimum=thresholds().related, exclude=exclude)
    return describe_matches(db, matches)


def _prediction(prediction, labels: dict[str, str]) -> dict[str, Any]:
    return {
        "key": prediction.label,
        "label": labels.get(prediction.label, prediction.label),
        "probability": prediction.probability,
        "alternatives": [
            {"key": key, "label": labels.get(key, key), "probability": probability}
            for key, probability in prediction.alternatives
        ],
    }


def analyze_text(db: Session, text: str, exclude_claim_id: str | None = None) -> dict[str, Any]:
    """Résultat complet de l'analyse, sans rien enregistrer."""
    encoder = get_encoder()
    result: dict[str, Any] = {
        "encoder": encoder.name,
        "degraded": encoder.degraded,
        "matches": find_similar(db, text, exclude_claim_id),
        "manipulation": None,
        "thematique": None,
        "verdict": None,
        # disabled : désactivé par l'administration ; unreliable : modèle sous le seuil de fiabilité ;
        # untrained : aucun modèle entraîné pour ce modèle de phrases ; enabled : proposé.
        "verdict_status": "untrained",
    }

    classifiers = get_classifiers()
    if classifiers is None or not classifiers.compatible:
        return result

    predictions = classifiers.predict(text)
    if "manipulation" in predictions:
        result["manipulation"] = _prediction(predictions["manipulation"], MANIPULATION_TYPES)
        result["manipulation"]["reliable"] = classifiers.heads["manipulation"]["reliable"]
    if "thematique" in predictions:
        result["thematique"] = _prediction(predictions["thematique"], THEMATIQUE_LABELS)
        result["thematique"]["reliable"] = classifiers.heads["thematique"]["reliable"]

    head = classifiers.heads.get("verdict")
    if head is None:
        return result
    if not head["reliable"]:
        result["verdict_status"] = "unreliable"
    elif not get_platform_settings(db).ai_verdict_enabled:
        result["verdict_status"] = "disabled"
    elif "verdict" in predictions:
        result["verdict_status"] = "enabled"
        result["verdict"] = _prediction(predictions["verdict"], VERDICT_GROUP_LABELS)
    return result


def analyze_claim(db: Session, claim: Claim) -> AIAnalysis:
    """Analyse une affirmation et enregistre le résultat (une ligne par analyse, la dernière fait foi)."""
    details = analyze_text(db, claim.claim_text, exclude_claim_id=claim.id)
    manipulation = details["manipulation"]
    analysis = AIAnalysis(
        claim_id=claim.id,
        model=details["encoder"],
        prediction=manipulation["key"] if manipulation else "unknown",
        confidence=manipulation["probability"] if manipulation else None,
        details=details,
    )
    # La thématique proposée remplit le champ s'il est vide ; l'équipe peut la corriger.
    if claim.thematique is None and details["thematique"] and details["thematique"]["reliable"]:
        claim.thematique = details["thematique"]["key"]
    db.add(analysis)
    db.commit()
    db.refresh(analysis)
    return analysis


def analyze_claim_safely(db: Session, claim: Claim) -> AIAnalysis | None:
    """Analyse sans jamais faire échouer l'action de l'utilisateur qui l'a déclenchée."""
    try:
        return analyze_claim(db, claim)
    except Exception:
        db.rollback()
        logger.exception("Analyse automatique impossible pour %s", claim.id)
        return None


def analyze_in_background(claim_id: str) -> None:
    """Tâche de fond (après la réponse HTTP) : analyse si l'analyse automatique est activée."""
    with SessionLocal() as db:
        if not get_platform_settings(db).ai_enabled:
            return
        claim = db.get(Claim, claim_id)
        if claim is not None:
            analyze_claim_safely(db, claim)


def latest_analysis(claim: Claim) -> AIAnalysis | None:
    return claim.ai_analyses[-1] if claim.ai_analyses else None
