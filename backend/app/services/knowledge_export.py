"""
Documents envoyés à la base de connaissances privée de la Sandbox IA de Code for Africa.

Trois sources :
- les fact-checks publiés (un document par article) ;
- la base de référence des claims vérifiés (un document par thématique, découpé en parts) ;
- des documents de l'équipe déjà prêts (PDF, Word, texte), envoyés tels quels par le script.

Avant tout envoi, les données personnelles visibles dans le texte sont retirées : numéros de
téléphone et adresses e-mail (règle du projet : rien de personnel ne part vers la Sandbox).
"""

import hashlib
import re
from dataclasses import dataclass
from itertools import groupby

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.ai.labels import THEMATIQUE_LABELS
from app.core.editorial import VERDICT_LABELS
from app.models.fact_check import FactCheck
from app.models.reference_claim import ReferenceClaim
from app.services.feed_reader import plain_text

CLAIMS_PER_DOCUMENT = 60

# Numéros : +235 63 00 31 30, 00235…, 66 12 34 56, (+33) 6 12 34 56 78… (au moins 8 chiffres).
PHONE = re.compile(r"(?<![\w/.=?&-])(?:\+|00)?\(?\d[\d\s().-]{6,}\d(?![\w/-])")
DATE = re.compile(r"^\d{4}-\d{2}-\d{2}$|^\d{1,2}[/.-]\d{1,2}[/.-]\d{2,4}$|^\d{4}\s*[-/]\s*\d{4}$")


def _looks_like_phone(value: str) -> bool:
    """Forme d'un numéro : indicatif (+235, 00…), chiffres groupés par deux, ou 8 à 10 chiffres d'affilée.
    Les dates, plages d'années (2025-2026) et montants groupés par trois (150 000 000 FCFA) sont gardés."""
    candidate = value.strip(" ()")
    digits = re.sub(r"\D", "", candidate)
    if DATE.match(candidate) or not 8 <= len(digits) <= 15:
        return False
    if candidate.startswith(("+", "00")):
        return True
    groups = [group for group in re.split(r"[\s().-]+", candidate) if group]
    if len(groups) == 1:
        return len(digits) <= 10
    if all(len(group) == 3 for group in groups[1:]):
        return False
    return sum(len(group) == 2 for group in groups) >= len(groups) - 1


EMAIL = re.compile(r"[\w.+-]+@[\w-]+(?:\.[\w-]+)+")


@dataclass
class KnowledgeDocument:
    """Un fichier à envoyer : son nom, son texte, et l'empreinte qui évite de le renvoyer s'il n'a pas changé."""

    name: str
    text: str

    @property
    def digest(self) -> str:
        return hashlib.sha256(self.text.encode()).hexdigest()


def scrub(text: str) -> str:
    """Retire numéros de téléphone et adresses e-mail d'un texte libre ; les dates (21/07/2025, 2025-07-21) restent."""

    def phone(match: re.Match) -> str:
        value = match.group()
        return "[numéro retiré]" if _looks_like_phone(value) else value

    return PHONE.sub(phone, EMAIL.sub("[adresse retirée]", text))


def _verdict(key: str | None, fallback: str | None = None) -> str:
    return VERDICT_LABELS["fr"].get(key or "", fallback or key or "non précisé")


def _thematique(key: str | None) -> str:
    return THEMATIQUE_LABELS.get(key or "", key or "non précisée")


def _slug(value: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")[:80] or "document"


def fact_check_document(item: FactCheck, site_url: str) -> KnowledgeDocument:
    url = f"{site_url.rstrip('/')}/verifications/{item.slug}"
    lines = [
        f"# {item.title}",
        "",
        "Type : vérification des faits publiée par SaoCheck (Tchad)",
        f"Verdict : {_verdict(item.verdict)}",
        f"Thématique : {_thematique(item.thematique)}",
        f"Langue : {item.lang}",
        f"Date de publication : {item.published_at.date().isoformat() if item.published_at else 'non publiée'}",
        f"Adresse : {url}",
        "",
    ]
    if item.excerpt:
        lines += ["## En bref", scrub(item.excerpt.strip()), ""]
    if item.claim_statement:
        lines += ["## Ce qui est affirmé", scrub(item.claim_statement.strip()), ""]
    if item.original_post and item.original_post.get("platform"):
        lines += [f"Plateforme d'origine : {item.original_post['platform']}", ""]
    if item.context:
        lines += ["## Contexte", scrub(plain_text(item.context)), ""]
    if item.process:
        lines += ["## Comment la vérification a été faite"]
        lines += [f"{index}. {scrub(step.strip())}" for index, step in enumerate(item.process, start=1)]
        lines.append("")
    if item.conclusion:
        lines += ["## Conclusion", scrub(plain_text(item.conclusion)), ""]
    if item.sources:
        lines += ["## Sources"]
        for source in item.sources:
            label = source.get("label", "")
            lines.append(f"- {scrub(label)} : {source['url']}" if source.get("url") else f"- {scrub(label)}")
        lines.append("")
    return KnowledgeDocument(name=f"fact-check-{item.slug[:90]}.md", text="\n".join(lines).strip() + "\n")


def reference_documents(claims: list[ReferenceClaim]) -> list[KnowledgeDocument]:
    """Les claims de référence, regroupés par thématique (parts de 60 claims au plus)."""
    documents: list[KnowledgeDocument] = []
    ordered = sorted(claims, key=lambda claim: (claim.thematique or "zz", claim.external_id))
    for key, group in groupby(ordered, key=lambda claim: claim.thematique):
        items = list(group)
        parts = [items[start : start + CLAIMS_PER_DOCUMENT] for start in range(0, len(items), CLAIMS_PER_DOCUMENT)]
        for number, part in enumerate(parts, start=1):
            title = f"Base de référence SaoCheck : claims déjà vérifiés, thématique « {_thematique(key)} »"
            if len(parts) > 1:
                title += f" (partie {number}/{len(parts)})"
            lines = [
                f"# {title}",
                "",
                "Affirmations déjà vérifiées par SaoCheck ou par d'autres plateformes de vérification des faits "
                "(Tchad, Sahel, Afrique de l'Ouest et centrale). Chaque entrée donne le verdict et la source.",
                "",
            ]
            for claim in part:
                lines += [
                    f"## {claim.external_id}",
                    f"Affirmation : {scrub(' '.join(claim.claim_text.split()))}",
                    f"Verdict : {_verdict(claim.verdict, claim.verdict_label)}",
                ]
                details = [
                    ("Pays", claim.country),
                    ("Plateforme", claim.platform),
                    ("Vérifié par", claim.dataset),
                    ("Date", claim.reviewed_on.isoformat() if claim.reviewed_on else None),
                    ("Source", claim.url),
                ]
                lines += [f"{label} : {value}" for label, value in details if value]
                if claim.quality != "validé":
                    lines.append(f"Qualité : {claim.quality}")
                lines.append("")
            name = f"reference-{_slug(key or 'autres')}" + (f"-{number}" if len(parts) > 1 else "") + ".md"
            documents.append(KnowledgeDocument(name=name, text="\n".join(lines).strip() + "\n"))
    return documents


def build_documents(db: Session, site_url: str) -> list[KnowledgeDocument]:
    fact_checks = db.scalars(
        select(FactCheck).where(FactCheck.status == "published").order_by(FactCheck.published_at)
    ).all()
    claims = db.scalars(select(ReferenceClaim)).all()
    return [fact_check_document(item, site_url) for item in fact_checks] + reference_documents(list(claims))
