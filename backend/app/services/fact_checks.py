"""
Règles métier des fact-checks : circuit éditorial, droits, complétude avant publication,
adresses (slugs) et présentation publique.

Correspondance entre les rôles du cahier (section 44) et ceux de la plateforme :
- Fact-checker / contributeur  → analyst            : crée ses brouillons et les envoie en édition ;
- Éditeur                      → mediaEditor        : relit et modifie en édition, transmet ou renvoie ;
- Rédacteur en chef            → seniorFactChecker  : valide, publie, corrige un article publié ;
- Administrateur               → administrator      : tous les droits.
"""

import re
import unicodedata
from dataclasses import dataclass
from datetime import datetime, timezone

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.html import html_to_text
from app.models.fact_check import FactCheck
from app.models.user import User

ADMIN = "administrator"
CHIEF = "seniorFactChecker"
EDITOR = "mediaEditor"
FACT_CHECKER = "analyst"

# Qui peut modifier le contenu d'un article, selon son étape.
EDIT_ROLES: dict[str, set[str]] = {
    "draft": {EDITOR, CHIEF, ADMIN},  # + l'auteur du brouillon
    "edition": {EDITOR, CHIEF, ADMIN},
    "chief_review": {CHIEF, ADMIN},
    "published": {CHIEF, ADMIN},  # avec une note de correction ou de mise à jour
    "unpublished": {CHIEF, ADMIN},
}


@dataclass(frozen=True)
class Transition:
    source: str
    target: str
    roles: frozenset[str]
    author_allowed: bool = False  # l'auteur du brouillon peut aussi effectuer l'action
    note_required: bool = False


# Circuit (sections 20 et 45) : chaque étape peut renvoyer l'article à la précédente.
TRANSITIONS: dict[tuple[str, str], Transition] = {
    ("draft", "submit"): Transition("draft", "edition", frozenset({EDITOR, CHIEF, ADMIN}), author_allowed=True),
    ("edition", "approve"): Transition("edition", "chief_review", frozenset({EDITOR, CHIEF, ADMIN})),
    ("edition", "return"): Transition("edition", "draft", frozenset({EDITOR, CHIEF, ADMIN}), note_required=True),
    ("chief_review", "publish"): Transition("chief_review", "published", frozenset({CHIEF, ADMIN})),
    ("chief_review", "return"): Transition("chief_review", "edition", frozenset({CHIEF, ADMIN}), note_required=True),
    ("published", "unpublish"): Transition("published", "unpublished", frozenset({CHIEF, ADMIN}), note_required=True),
    ("unpublished", "republish"): Transition("unpublished", "published", frozenset({CHIEF, ADMIN})),
}

# Champs comparés et conservés dans l'historique d'une correction (section 28 : ancienne et nouvelle version).
CONTENT_FIELDS = (
    "verdict",
    "thematique",
    "secondary_thematiques",
    "keywords",
    "title",
    "seo_title",
    "meta_description",
    "excerpt",
    "claim_statement",
    "context",
    "process",
    "evidence",
    "sources",
    "original_post",
    "contact",
    "conclusion",
    "image_url",
    "image_alt",
    "image_caption",
    "image_credit",
)


def can_edit(user: User, fact_check: FactCheck) -> bool:
    if fact_check.status == "draft" and fact_check.author_id == user.id:
        return True
    return user.role in EDIT_ROLES.get(fact_check.status, set())


def find_transition(user: User, fact_check: FactCheck, action: str) -> Transition | None:
    """Renvoie la transition si l'action est possible depuis l'étape actuelle et autorisée pour cet utilisateur."""
    transition = TRANSITIONS.get((fact_check.status, action))
    if transition is None:
        return None
    if user.role in transition.roles or (transition.author_allowed and fact_check.author_id == user.id):
        return transition
    return None


# Intertitres seuls (plan type inséré mais pas encore rédigé) : ils ne comptent pas comme du texte.
HEADINGS = re.compile(r"<h[1-6][^>]*>.*?</h[1-6]>", re.IGNORECASE | re.DOTALL)


def missing_for_publication(fact_check: FactCheck) -> list[str]:
    """Éléments obligatoires d'une fiche de fact-check encore absents.

    Le texte de l'article est libre : un seul texte (champ « context »), que la rédaction
    organise elle-même (ce qui circule, contexte, démarche, conclusion). L'affirmation
    courte, la démarche étape par étape et la conclusion séparée restent facultatives.
    """
    required = {
        "verdict": fact_check.verdict,
        "thematique": fact_check.thematique,
        "title": fact_check.title,
        "excerpt": fact_check.excerpt,
        "context": html_to_text(HEADINGS.sub(" ", fact_check.context or "")).strip(),
        "sources": fact_check.sources,
        "author": fact_check.author_id or (fact_check.credits or {}).get("verifiedBy"),
    }
    missing = [name for name, value in required.items() if not value]
    if fact_check.image_url and not fact_check.image_alt:
        missing.append("image_alt")  # accessibilité : toute image doit avoir un texte alternatif
    return missing


def slugify(text: str) -> str:
    """« Faux : la taxe n'a pas été votée » → « faux-la-taxe-n-a-pas-ete-votee »."""
    ascii_text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode("ascii")
    slug = re.sub(r"[^a-z0-9]+", "-", ascii_text.lower()).strip("-")
    return slug[:180].rstrip("-") or "fact-check"


def unique_slug(db: Session, base: str, exclude_id: str | None = None) -> str:
    """Ajoute un suffixe numérique si l'adresse est déjà prise."""
    candidate, index = base, 2
    while True:
        query = select(FactCheck.id).where(FactCheck.slug == candidate)
        if exclude_id:
            query = query.where(FactCheck.id != exclude_id)
        if db.scalar(query) is None:
            return candidate
        candidate, index = f"{base}-{index}", index + 1


def now() -> datetime:
    return datetime.now(timezone.utc)


# ---------------------------------------------------------------------------
# Présentation publique (forme du type FactCheck du portail)
# ---------------------------------------------------------------------------


def _name(user: User | None, credits: dict | None, key: str) -> str:
    """Nom du compte s'il existe, sinon le nom saisi pour un article repris, sinon l'équipe."""
    if user is not None:
        return user.full_name
    return (credits or {}).get(key) or "Équipe SaoCheck"


def translation_slug(db: Session, fact_check: FactCheck) -> str | None:
    """Adresse de la version dans l'autre langue, si elle est publiée (dans un sens ou dans l'autre)."""
    if fact_check.translation_of is not None and fact_check.translation_of.status == "published":
        return fact_check.translation_of.slug
    return db.scalar(
        select(FactCheck.slug).where(FactCheck.translation_of_id == fact_check.id, FactCheck.status == "published")
    )


def to_public_card(fact_check: FactCheck) -> dict:
    return {
        "slug": fact_check.slug,
        "lang": fact_check.lang,
        "verdict": fact_check.verdict,
        "thematique": fact_check.thematique,
        "title": fact_check.title,
        "excerpt": fact_check.excerpt,
        "image": fact_check.image_url,
        "image_alt": fact_check.image_alt,
        "published_at": fact_check.published_at,
        "updated_at": fact_check.content_updated_at,
    }


def to_public(db: Session, fact_check: FactCheck) -> dict:
    return {
        **to_public_card(fact_check),
        "translation_slug": translation_slug(db, fact_check),
        "secondary_thematiques": fact_check.secondary_thematiques,
        "seo_title": fact_check.seo_title,
        "meta_description": fact_check.meta_description,
        "keywords": fact_check.keywords,
        "claim": fact_check.claim_statement or "",
        "context": fact_check.context,
        "process": fact_check.process,
        "evidence": fact_check.evidence,
        "sources": fact_check.sources,
        "original_post": fact_check.original_post,
        "contact": fact_check.contact,
        "conclusion": fact_check.conclusion or "",
        "image_caption": fact_check.image_caption,
        "image_credit": fact_check.image_credit,
        "verified_by": _name(fact_check.author, fact_check.credits, "verifiedBy"),
        "edited_by": _name(fact_check.editor, fact_check.credits, "editedBy"),
        "approved_by": _name(fact_check.approver, fact_check.credits, "approvedBy"),
        "corrections": [
            {"date": item.created_at, "reason": item.reason, "text": item.text, "kind": item.kind}
            for item in fact_check.corrections
        ],
    }
