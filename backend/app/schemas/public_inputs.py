"""
Schémas des formulaires publics et de la boîte de réception de l'équipe.

Les formulaires du portail envoient des noms de champs en camelCase (articleUrl, problemType…) :
les schémas d'entrée acceptent les deux écritures. Un champ laissé vide ("") est traité comme absent.
"""

from datetime import date, datetime
from typing import Annotated, Any, Generic, Literal, TypeVar

from pydantic import BaseModel, BeforeValidator, ConfigDict, EmailStr, Field, HttpUrl
from pydantic.alias_generators import to_camel

InboxStatus = Literal["new", "in_progress", "processed", "rejected"]

# Valeurs identiques à celles des formulaires du portail (frontend : content/public/*.ts).
ContactCategory = Literal["editorial", "institutionnel", "partenariat", "formation", "signalement", "correction"]
ProblemType = Literal[
    "erreur-factuelle",
    "chiffres-donnees",
    "attribution",
    "lien-reference",
    "information-omise",
    "contexte",
    "verdict",
    "autre",
]
Platform = Literal["facebook", "whatsapp", "tiktok", "x", "instagram", "youtube", "site-web", "autre"]


def _blank_to_none(value: object) -> object:
    if isinstance(value, str):
        value = value.strip()
        return value or None
    return value


def _strip(value: object) -> object:
    return value.strip() if isinstance(value, str) else value


BlankAsNone = BeforeValidator(_blank_to_none)
Stripped = BeforeValidator(_strip)


def optional_text(max_length: int) -> Any:
    """Texte facultatif : "" devient None, la longueur maximale ne s'applique qu'à une vraie valeur."""
    return Annotated[Annotated[str, Field(max_length=max_length)] | None, BlankAsNone, Field(default=None)]


Name = Annotated[str, Stripped, Field(min_length=2, max_length=150)]
OptionalName = optional_text(150)
OptionalEmail = Annotated[EmailStr | None, BlankAsNone, Field(default=None)]
LongText = Annotated[str, Stripped, Field(min_length=10, max_length=10_000)]
OptionalText = optional_text(10_000)
OptionalSource = optional_text(1000)
OptionalPhone = optional_text(40)


class PublicForm(BaseModel):
    """Socle des formulaires publics : camelCase accepté, champs inconnus ignorés, champ piège facultatif."""

    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True, extra="ignore")

    # Champ piège : invisible pour les visiteurs, rempli seulement par les robots.
    website: Annotated[str | None, BlankAsNone] = None


class ContactCreate(PublicForm):
    name: Name
    email: EmailStr
    category: ContactCategory
    subject: Annotated[str, Stripped, Field(min_length=2, max_length=200)]
    message: LongText


class ErrorReportCreate(PublicForm):
    article_url: HttpUrl
    problem_type: ProblemType
    explanation: Annotated[str, Stripped, Field(min_length=20, max_length=10_000)]
    # Lien ou simple référence d'un document : texte libre.
    source_url: OptionalSource
    name: OptionalName
    email: OptionalEmail


class TopicSuggestionCreate(PublicForm):
    topic: Annotated[str, Stripped, Field(min_length=3, max_length=200)]
    reason: Annotated[str, Stripped, Field(min_length=20, max_length=10_000)]
    links: OptionalText
    name: OptionalName
    email: OptionalEmail


class NewsletterCreate(PublicForm):
    email: EmailStr


class SubmissionFields(PublicForm):
    """Champs texte du formulaire « Soumettre une information » (envoyé en multipart avec les fichiers)."""

    name: Name
    email: EmailStr
    phone: OptionalPhone
    url: Annotated[HttpUrl | None, BlankAsNone] = None
    platform: Annotated[Platform | None, BlankAsNone] = None
    approximate_date: Annotated[date | None, BlankAsNone] = None
    claim: OptionalText
    reason: OptionalText
    extra: OptionalText
    consent: bool


class Received(BaseModel):
    """Réponse des formulaires publics : rien n'est renvoyé de ce qui a été saisi."""

    status: Literal["received"] = "received"


# ---------------------------------------------------------------------------
# Boîte de réception de l'équipe
# ---------------------------------------------------------------------------


class InboxUpdate(BaseModel):
    status: InboxStatus


class InboxOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    status: InboxStatus
    handled_by: str | None
    created_at: datetime
    updated_at: datetime


class ContactMessageOut(InboxOut):
    name: str
    email: str
    category: str
    subject: str
    message: str


class ErrorReportOut(InboxOut):
    article_url: str
    problem_type: str
    explanation: str
    source: str | None
    name: str | None
    email: str | None


class SubmissionFileOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    original_name: str
    content_type: str
    size: int


class PublicSubmissionOut(InboxOut):
    name: str
    email: str
    phone: str | None
    url: str | None
    platform: str | None
    approximate_date: date | None
    claim: str | None
    reason: str | None
    extra: str | None
    claim_id: str | None
    files: list[SubmissionFileOut]


class TopicSuggestionOut(InboxOut):
    topic: str
    reason: str
    links: str | None
    name: str | None
    email: str | None


class NewsletterSubscriberOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    email: str
    active: bool
    created_at: datetime
    unsubscribed_at: datetime | None


T = TypeVar("T")


class Page(BaseModel, Generic[T]):
    items: list[T]
    total: int
