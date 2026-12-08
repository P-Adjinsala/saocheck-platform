from datetime import datetime
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, HttpUrl

SourceType = Literal["website", "social_media", "telegram", "rss", "radio_tv", "whatsapp", "other"]
SourcePlatform = Literal[
    "twitter", "facebook", "telegram", "rss", "radio", "tv", "whatsapp", "website", "tiktok", "youtube", "other"
]
SourceFrequency = Literal["realtime", "fifteenMinutes", "hourly", "daily"]

ShortLabel = Annotated[str, Field(max_length=100)]


class SourceBase(BaseModel):
    name: str = Field(min_length=2, max_length=150)
    type: SourceType
    url: HttpUrl
    platform: SourcePlatform | None = None
    identifier: Annotated[str, Field(max_length=255)] | None = None
    # Flux RSS/Atom d'une page de réseau social (lu par la collecte intégrée).
    feed_url: HttpUrl | None = None
    category: Annotated[str, Field(max_length=40)] | None = None
    region: ShortLabel | None = None
    frequency: SourceFrequency = "hourly"
    active: bool = True
    reliability_score: float = Field(default=0.5, ge=0, le=1)


class SourceCreate(SourceBase):
    # Jeton d'accès à l'API de la plateforme : chiffré en base, jamais renvoyé.
    credentials: Annotated[str, Field(min_length=1, max_length=2000)] | None = None


class SourceUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=150)
    type: SourceType | None = None
    url: HttpUrl | None = None
    platform: SourcePlatform | None = None
    identifier: Annotated[str, Field(max_length=255)] | None = None
    # null : retirer le flux.
    feed_url: HttpUrl | None = None
    category: Annotated[str, Field(max_length=40)] | None = None
    region: ShortLabel | None = None
    frequency: SourceFrequency | None = None
    active: bool | None = None
    reliability_score: float | None = Field(default=None, ge=0, le=1)
    # Nouveau jeton ; chaîne vide : retirer le jeton enregistré.
    credentials: Annotated[str, Field(max_length=2000)] | None = None


class SourceOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    type: str
    url: str
    platform: str | None
    identifier: str | None
    feed_url: str | None = None
    category: str | None
    region: str | None
    frequency: str
    active: bool
    reliability_score: float
    has_credentials: bool
    last_status: str
    last_error: str | None
    last_checked_at: datetime | None
    created_at: datetime


class SourceWithStats(SourceOut):
    # Contenus reçus sur 24 h et alertes levées sur 30 jours.
    contents_24h: int = 0
    alerts_30d: int = 0


class SourceListResponse(BaseModel):
    items: list[SourceWithStats]
    total: int


class SourceEventOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    source_id: str
    source_name: str
    platform: str | None
    kind: str
    count: int
    message: str | None
    created_at: datetime


class SourceOverview(BaseModel):
    total: int
    active: int
    average_reliability: float | None
    alerts_30d: int
    contents_24h: int
    events: list[SourceEventOut]


class CheckStep(BaseModel):
    label: str
    ok: bool
    detail: str | None = None


class SourceTestResult(BaseModel):
    ok: bool
    # Vrai quand le test n'a pas pu être fait depuis le serveur (réseau social : vérifié par le collecteur).
    skipped: bool = False
    message: str
    steps: list[CheckStep]


class CollectedSource(BaseModel):
    """Résultat de la lecture d'une source par la collecte intégrée."""

    source_id: str
    name: str
    ok: bool
    created: int
    duplicates: int
    signals: int
    error: str | None = None


class CollectionResult(BaseModel):
    created: int
    signals: int
    # Sources reportées au tour suivant faute de temps.
    skipped: int
    sources: list[CollectedSource]
