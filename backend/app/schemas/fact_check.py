"""
Schémas des fact-checks.

- Côté équipe (tableau de bord) : noms en snake_case, tous les champs, y compris le statut éditorial.
- Côté public (portail) : noms en camelCase, exactement la forme du type `FactCheck` du frontend
  (data/factChecks.ts), pour que le portail puisse remplacer ses données d'exemple sans adaptation.
"""

from datetime import date as Date
from datetime import datetime
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, HttpUrl, field_validator
from pydantic.alias_generators import to_camel

from app.core.editorial import (
    ArticleLanguage,
    CorrectionKind,
    FactCheckStatus,
    SourceType,
    Thematique,
    Verdict,
)
from app.core.html import sanitize_html
from app.core.legacy import normalize_legacy_path

ShortText = Annotated[str, Field(min_length=1, max_length=500)]
Slug = Annotated[str, Field(min_length=3, max_length=200, pattern=r"^[a-z0-9]+(?:-[a-z0-9]+)*$")]


# ---------------------------------------------------------------------------
# Parties de l'article (stockées en JSON)
# ---------------------------------------------------------------------------


class CamelModel(BaseModel):
    """Accepte et renvoie les deux écritures (snake_case et camelCase)."""

    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True, serialize_by_alias=True)


class SourceItem(CamelModel):
    label: ShortText
    url: HttpUrl | None = None
    type: SourceType | None = None
    # Intérêt éventuel de la source, à signaler lorsqu'il peut influencer l'appréciation de la preuve.
    interest: Annotated[str, Field(max_length=500)] | None = None


class EvidenceItem(CamelModel):
    image: HttpUrl | None = None
    alt: ShortText
    caption: ShortText
    source: ShortText
    credit: Annotated[str, Field(max_length=300)] | None = None
    date: Date | None = None


class OriginalPost(CamelModel):
    """Publication à l'origine de l'affirmation, avec son archive (sections 18 et 43)."""

    platform: Annotated[str, Field(min_length=1, max_length=50)]
    url: HttpUrl | None = None
    author: Annotated[str, Field(max_length=200)] | None = None
    published_at: Date | None = None
    archive_url: HttpUrl | None = None
    archived_at: Date | None = None
    deleted: bool = False


class ContactInfo(CamelModel):
    """Contact avec l'auteur de l'affirmation (section 22)."""

    party: ShortText
    contacted_at: Date | None = None
    response: Annotated[str, Field(max_length=5000)] | None = None


class Credits(CamelModel):
    """Noms affichés pour les personnes sans compte (articles repris de l'ancien site)."""

    verified_by: Annotated[str, Field(max_length=150)] | None = None
    edited_by: Annotated[str, Field(max_length=150)] | None = None
    approved_by: Annotated[str, Field(max_length=150)] | None = None


class ChangeNote(BaseModel):
    """Note obligatoire pour toute modification d'un article publié (section 28)."""

    kind: CorrectionKind
    reason: Annotated[str, Field(min_length=5, max_length=2000)]
    text: Annotated[str, Field(min_length=5, max_length=2000)]


# ---------------------------------------------------------------------------
# Équipe
# ---------------------------------------------------------------------------


class FactCheckFields(BaseModel):
    """Champs modifiables d'un article. Un brouillon peut être incomplet ; la publication vérifie tout."""

    slug: Slug | None = None
    translation_of_id: str | None = None
    legacy_path: Annotated[str, Field(max_length=500)] | None = None
    claim_id: str | None = None

    verdict: Verdict | None = None
    thematique: Thematique | None = None
    secondary_thematiques: list[Thematique] | None = None
    keywords: list[Annotated[str, Field(max_length=60)]] | None = Field(default=None, max_length=20)

    title: Annotated[str, Field(min_length=5, max_length=300)] | None = None
    seo_title: Annotated[str, Field(max_length=300)] | None = None
    meta_description: Annotated[str, Field(max_length=320)] | None = None
    excerpt: Annotated[str, Field(max_length=1000)] | None = None
    claim_statement: Annotated[str, Field(max_length=5000)] | None = None
    context: Annotated[str, Field(max_length=20_000)] | None = None
    process: list[Annotated[str, Field(min_length=1, max_length=2000)]] | None = Field(default=None, max_length=30)
    evidence: list[EvidenceItem] | None = Field(default=None, max_length=30)
    sources: list[SourceItem] | None = Field(default=None, max_length=50)
    original_post: OriginalPost | None = None
    contact: ContactInfo | None = None
    conclusion: Annotated[str, Field(max_length=10_000)] | None = None

    image_url: HttpUrl | None = None
    image_alt: Annotated[str, Field(max_length=500)] | None = None
    image_caption: Annotated[str, Field(max_length=500)] | None = None
    image_credit: Annotated[str, Field(max_length=300)] | None = None

    credits: Credits | None = None

    # Le contexte et la conclusion viennent de l'éditeur riche : HTML nettoyé (liste blanche de balises).
    @field_validator("legacy_path")
    @classmethod
    def _normalize_legacy_path(cls, value: str | None) -> str | None:
        """Ancienne adresse WordPress, enregistrée sous une forme unique (voir app/core/legacy.py)."""
        if value is None or not value.strip():
            return None
        return normalize_legacy_path(value)

    @field_validator("context", "conclusion")
    @classmethod
    def clean_html(cls, value: str | None) -> str | None:
        return sanitize_html(value)


class FactCheckCreate(FactCheckFields):
    title: Annotated[str, Field(min_length=5, max_length=300)]
    lang: ArticleLanguage = "fr"


class FactCheckUpdate(FactCheckFields):
    # Exigée seulement quand l'article est déjà publié.
    change: ChangeNote | None = None


class TransitionAction(BaseModel):
    action: Literal["publish", "unpublish", "republish"]
    note: Annotated[str, Field(max_length=2000)] | None = None


class PersonOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    full_name: str


class CorrectionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    kind: str
    reason: str
    text: str
    previous_values: dict
    new_values: dict
    created_by: str | None
    created_at: datetime


class FactCheckEventOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    actor_id: str | None
    action: str
    from_status: str | None
    to_status: str
    note: str | None
    created_at: datetime


class FactCheckOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    slug: str
    lang: str
    status: FactCheckStatus
    translation_of_id: str | None
    legacy_path: str | None
    claim_id: str | None
    verdict: str | None
    thematique: str | None
    secondary_thematiques: list[str]
    keywords: list[str]
    title: str
    seo_title: str | None
    meta_description: str | None
    excerpt: str | None
    claim_statement: str | None
    context: str | None
    process: list[str]
    evidence: list[dict]
    sources: list[dict]
    original_post: dict | None
    contact: dict | None
    conclusion: str | None
    image_url: str | None
    image_alt: str | None
    image_caption: str | None
    image_credit: str | None
    author: PersonOut | None
    editor: PersonOut | None
    approver: PersonOut | None
    credits: dict | None
    published_at: datetime | None
    content_updated_at: datetime | None
    created_at: datetime
    updated_at: datetime
    corrections: list[CorrectionOut]
    views: int
    # Champs manquants avant publication (vide quand l'article est prêt).
    missing_for_publication: list[str] = []


class FactCheckSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    slug: str
    lang: str
    status: FactCheckStatus
    verdict: str | None
    thematique: str | None
    title: str
    excerpt: str | None
    image_url: str | None
    author: PersonOut | None
    credits: dict | None
    views: int
    word_count: int
    published_at: datetime | None
    updated_at: datetime


class FactCheckPage(BaseModel):
    items: list[FactCheckOut]
    total: int


# ---------------------------------------------------------------------------
# Portail public
# ---------------------------------------------------------------------------


class PublicCorrection(CamelModel):
    date: datetime
    reason: str
    text: str
    kind: str


class PublicFactCheckCard(CamelModel):
    slug: str
    lang: str
    verdict: str
    thematique: str
    title: str
    excerpt: str
    image: str | None
    image_alt: str | None
    published_at: datetime
    updated_at: datetime | None


class PublicFactCheck(PublicFactCheckCard):
    translation_slug: str | None
    secondary_thematiques: list[str]
    seo_title: str | None
    meta_description: str | None
    keywords: list[str]
    claim: str
    context: str
    process: list[str]
    evidence: list[dict]
    sources: list[dict]
    original_post: dict | None
    contact: dict | None
    conclusion: str
    image_caption: str | None
    image_credit: str | None
    verified_by: str
    edited_by: str
    approved_by: str
    corrections: list[PublicCorrection]


class PublicFactCheckPage(CamelModel):
    items: list[PublicFactCheckCard]
    total: int


class PublicCorrectionEntry(CamelModel):
    """Ligne de la page « Corrections et mises à jour »."""

    date: datetime
    kind: str
    text: str
    slug: str
    title: str
    lang: str
