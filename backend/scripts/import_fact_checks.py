"""
Importe des fact-checks au format du portail (type `FactCheck` du frontend, en JSON).

Sert à la reprise des articles de l'ancien site WordPress (cahier, section 40) et au jeu d'essai.
Chaque article importé est publié avec sa date d'origine ; les noms des auteurs sont repris tels quels.
Un article dont l'adresse (slug) existe déjà est ignoré : l'import peut être relancé sans doublon.

Usage :
    python -m scripts.import_fact_checks scripts/sample_fact_checks.json
    python -m scripts.import_fact_checks export_wordpress.json --draft     # importer en brouillons
"""

import argparse
import json
import sys
from datetime import date, datetime, time, timezone
from pathlib import Path

from pydantic import BaseModel, ConfigDict, Field, HttpUrl, ValidationError
from pydantic.alias_generators import to_camel
from sqlalchemy import select

from app.core.database import SessionLocal
from app.core.editorial import ArticleLanguage, Thematique, Verdict
from app.core.html import text_to_html
from app.core.legacy import normalize_legacy_path
from app.models.fact_check import FactCheck, FactCheckCorrection
from app.schemas.fact_check import (
    ContactInfo,
    EvidenceItem,
    OriginalPost,
    Slug,
    SourceItem,
)


class ImportedCorrection(BaseModel):
    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True)

    date: date
    reason: str
    text: str
    kind: str = "correction"


class ImportedFactCheck(BaseModel):
    """Un article au format du portail."""

    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True, extra="ignore")

    slug: Slug
    lang: ArticleLanguage = "fr"
    translation_slug: str | None = None
    legacy_path: str | None = None
    verdict: Verdict
    thematique: Thematique
    secondary_thematiques: list[Thematique] = []
    title: str = Field(min_length=5, max_length=300)
    excerpt: str
    claim: str
    context: str
    process: list[str] = []
    evidence: list[EvidenceItem] = []
    sources: list[SourceItem] = []
    original_post: OriginalPost | None = None
    contact: ContactInfo | None = None
    conclusion: str
    image: HttpUrl | None = None
    image_alt: str | None = None
    image_caption: str | None = None
    image_credit: str | None = None
    published_at: date
    updated_at: date | None = None
    verified_by: str | None = None
    edited_by: str | None = None
    approved_by: str | None = None
    corrections: list[ImportedCorrection] = []


def _moment(day: date) -> datetime:
    return datetime.combine(day, time(12, 0), tzinfo=timezone.utc)


def _dump(value: BaseModel | None) -> dict | None:
    return value.model_dump(mode="json") if value is not None else None


def import_items(items: list[ImportedFactCheck], publish: bool = True) -> tuple[int, int]:
    created = skipped = 0
    with SessionLocal() as db:
        by_slug: dict[str, FactCheck] = {}
        for item in items:
            if db.scalar(select(FactCheck.id).where(FactCheck.slug == item.slug)):
                skipped += 1
                continue
            credits = {"verifiedBy": item.verified_by, "editedBy": item.edited_by, "approvedBy": item.approved_by}
            fact_check = FactCheck(
                slug=item.slug,
                lang=item.lang,
                legacy_path=normalize_legacy_path(item.legacy_path) if item.legacy_path else None,
                status="published" if publish else "draft",
                verdict=item.verdict,
                thematique=item.thematique,
                secondary_thematiques=list(item.secondary_thematiques),
                title=item.title,
                excerpt=item.excerpt,
                claim_statement=item.claim,
                # Texte brut de l'ancien site → paragraphes HTML (forme produite par l'éditeur).
                context=text_to_html(item.context),
                process=item.process,
                evidence=[_dump(entry) for entry in item.evidence],
                sources=[_dump(entry) for entry in item.sources],
                original_post=_dump(item.original_post),
                contact=_dump(item.contact),
                conclusion=text_to_html(item.conclusion),
                image_url=str(item.image) if item.image else None,
                image_alt=item.image_alt,
                image_caption=item.image_caption,
                image_credit=item.image_credit,
                credits={key: value for key, value in credits.items() if value} or None,
                published_at=_moment(item.published_at) if publish else None,
                content_updated_at=_moment(item.updated_at) if item.updated_at else None,
            )
            for correction in item.corrections:
                fact_check.corrections.append(
                    FactCheckCorrection(
                        kind=correction.kind,
                        reason=correction.reason,
                        text=correction.text,
                        previous_values={},
                        new_values={},
                        created_at=_moment(correction.date),
                    )
                )
            db.add(fact_check)
            by_slug[item.slug] = fact_check
            created += 1
        db.flush()

        # Liens entre versions, une fois tous les articles créés : la version anglaise pointe vers l'originale.
        for item in items:
            if not item.translation_slug or item.slug not in by_slug:
                continue
            current = by_slug[item.slug]
            other = by_slug.get(item.translation_slug) or db.scalar(
                select(FactCheck).where(FactCheck.slug == item.translation_slug)
            )
            if other is None or other.lang == current.lang:
                continue
            translation, original = (other, current) if current.lang == "fr" else (current, other)
            translation.translation_of_id = original.id
        db.commit()
    return created, skipped


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("file", type=Path, help="Fichier JSON : liste d'articles au format du portail")
    parser.add_argument("--draft", action="store_true", help="Importer en brouillons au lieu de publier")
    args = parser.parse_args()

    try:
        raw = json.loads(args.file.read_text(encoding="utf-8"))
        items = [ImportedFactCheck.model_validate(entry) for entry in raw]
    except (OSError, json.JSONDecodeError) as error:
        print(f"Lecture impossible : {error}", file=sys.stderr)
        return 1
    except ValidationError as error:
        print(f"Fichier invalide :\n{error}", file=sys.stderr)
        return 1

    created, skipped = import_items(items, publish=not args.draft)
    print(f"{created} article(s) importé(s), {skipped} déjà présent(s).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
