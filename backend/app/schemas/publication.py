"""
Publications autres que les fact-checks : cours d'éducation aux médias (EMI), articles et rapports.
Les anciens types « guide » et « ressource » ont été fondus dans « cours » (migration 0007).

Noms en camelCase dans le JSON, comme le modèle de l'éditeur du tableau de bord (publications/model.ts).
Les champs HTML sont nettoyés à l'enregistrement (app/core/html.py).
"""

from __future__ import annotations

from datetime import datetime
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator
from pydantic.alias_generators import to_camel

from app.core.editorial import ArticleLanguage, Thematique
from app.core.html import sanitize_html
from app.schemas.fact_check import Slug

PublicationType = Literal["cours", "article", "rapport"]
# Plus de relecture obligatoire : brouillon → publié → archivé (les anciennes « review » sont redevenues brouillons).
PublicationStatus = Literal["draft", "published", "archived"]
MediaCategory = Literal["comprendre", "verifier", "se-proteger"]

Html = Annotated[str, Field(max_length=100_000)]
Line = Annotated[str, Field(max_length=500)]


class CamelModel(BaseModel):
    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True, serialize_by_alias=True)


class EditorBlock(CamelModel):
    title: Line = ""
    # Durée indicative d'un module de cours (« 45 à 60 minutes ») ; vide pour une leçon.
    duration: Annotated[str, Field(max_length=60)] = ""
    paras: Html = ""
    highlight: Annotated[str, Field(max_length=2000)] = ""
    list_intro: Line = ""
    list_items: list[Line] = Field(default=[], max_length=50)
    after: Html = ""
    cta_label: Annotated[str, Field(max_length=100)] = ""
    cta_to: Annotated[str, Field(max_length=500)] = ""
    subs: list[EditorBlock] = Field(default=[], max_length=20)

    @field_validator("paras", "after")
    @classmethod
    def clean(cls, value: str) -> str:
        return sanitize_html(value) or ""


class Attachment(CamelModel):
    """Document téléchargeable (rapports et cours EMI), envoyé par POST /media/documents."""

    url: Annotated[str, Field(max_length=1000, pattern=r"^https?://\S+/public/documents/[0-9a-f]{32}\.(pdf|docx)$")]
    name: Annotated[str, Field(min_length=1, max_length=200)]
    size: Annotated[int, Field(ge=0)] = 0
    format: Literal["pdf", "docx"]


Text = Annotated[str, Field(max_length=2000)]


class CourseSheet(CamelModel):
    """Fiche pédagogique d'un cours EMI (la langue est celle de la publication)."""

    domain: Line = ""
    level: Line = ""
    duration: Annotated[str, Field(max_length=60)] = ""
    modality: Line = ""
    audience: Line = ""
    competence: Text = ""


class QuizQuestion(CamelModel):
    """Question à choix unique du quiz final ; `answer` est l'indice de la bonne réponse."""

    question: Text
    options: list[Line] = Field(min_length=2, max_length=6)
    answer: Annotated[int, Field(ge=0, le=5)] = 0
    explanation: Text = ""

    @field_validator("answer")
    @classmethod
    def answer_exists(cls, value: int, info) -> int:
        options = info.data.get("options") or []
        if value >= len(options):
            raise ValueError("La bonne réponse doit être l'une des propositions")
        return value


class CourseExtras(CamelModel):
    """Parcours de formation : fiche, objectifs, évaluation finale, conclusion et guide du formateur."""

    sheet: CourseSheet = CourseSheet()
    objectives: list[Text] = Field(default=[], max_length=20)
    quiz: list[QuizQuestion] = Field(default=[], max_length=30)
    # Score minimal (en %) pour obtenir l'attestation de fin de formation.
    pass_score: Annotated[int, Field(ge=50, le=100)] = 80
    practical: Annotated[str, Field(max_length=100_000)] = ""
    conclusion: Html = ""
    trainer_guide: Annotated[str, Field(max_length=150_000)] = ""

    @field_validator("practical", "conclusion", "trainer_guide")
    @classmethod
    def clean(cls, value: str) -> str:
        return sanitize_html(value) or ""


class PublicationContent(CamelModel):
    intro: Html = ""
    blocks: list[EditorBlock] = Field(default=[], max_length=30)
    body: Annotated[str, Field(max_length=300_000)] = ""
    attachments: list[Attachment] = Field(default=[], max_length=20)
    # Cours EMI au format « parcours de formation » (absent pour les autres types et les anciens cours).
    course: CourseExtras | None = None

    @field_validator("intro", "body")
    @classmethod
    def clean(cls, value: str) -> str:
        return sanitize_html(value) or ""


class ImageValue(CamelModel):
    url: Annotated[str, Field(max_length=1000, pattern=r"^(https?://\S+)?$")] = ""
    alt: Line = ""
    caption: Line = ""
    credit: Annotated[str, Field(max_length=300)] = ""


class PublicationFields(CamelModel):
    slug: Slug | None = None
    lang: ArticleLanguage | None = None
    title: Annotated[str, Field(min_length=3, max_length=300)] | None = None
    summary: Annotated[str, Field(max_length=1000)] | None = None
    thematique: Thematique | None = None
    secondary_thematiques: list[Thematique] | None = None
    category: MediaCategory | None = None
    icon: Annotated[str, Field(max_length=40, pattern=r"^[a-z_]+$")] | None = None
    image: ImageValue | None = None
    content: PublicationContent | None = None
    author_name: Annotated[str, Field(max_length=150)] | None = None


class PublicationCreate(PublicationFields):
    type: PublicationType
    title: Annotated[str, Field(min_length=3, max_length=300)]


class PublicationStatusChange(BaseModel):
    status: PublicationStatus


class PublicationOut(CamelModel):
    model_config = ConfigDict(
        from_attributes=True, alias_generator=to_camel, populate_by_name=True, serialize_by_alias=True
    )

    id: str
    type: str
    status: str
    lang: str
    slug: str
    title: str
    summary: str | None
    thematique: str | None
    secondary_thematiques: list[str]
    category: str | None
    icon: str | None
    image: dict | None
    content: dict
    author_id: str | None
    author_name: str | None
    views: int
    published_at: datetime | None
    created_at: datetime
    updated_at: datetime
    missing_for_publication: list[str] = []


class PublicationPage(BaseModel):
    items: list[PublicationOut]
    total: int


class PublicPublicationCard(CamelModel):
    slug: str
    type: str
    lang: str
    title: str
    summary: str | None
    category: str | None
    icon: str | None
    image: dict | None
    published_at: datetime
    # Cours : nombre de modules et de mots, pour les cartes du catalogue (la liste n'envoie pas le contenu).
    module_count: int = 0
    words: int = 0
    # Cours : durée indicative de la fiche pédagogique (« 4 à 6 heures »), vide si elle n'est pas renseignée.
    duration: str = ""


class PublicPublication(PublicPublicationCard):
    thematique: str | None
    content: dict
    author_name: str | None
    updated_at: datetime
