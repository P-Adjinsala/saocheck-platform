from datetime import datetime
from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field, HttpUrl

Count = Annotated[int, Field(ge=0)]


class ContentFields(BaseModel):
    external_id: str | None = Field(default=None, max_length=255)
    text: str = Field(min_length=1, max_length=100_000)
    url: HttpUrl | None = None
    author: str | None = Field(default=None, max_length=255)
    published_at: datetime | None = None
    language: str | None = Field(default=None, max_length=20)
    content_hash: str | None = Field(default=None, max_length=128)
    shares: Count | None = None
    views: Count | None = None


class ContentCreate(ContentFields):
    source_id: str


class ContentBatch(BaseModel):
    """Dépôt d'un collecteur : les contenus d'une source reçus lors d'une synchronisation."""

    source_id: str
    items: list[ContentFields] = Field(max_length=500)
    # Erreur rencontrée par le collecteur (la synchronisation est alors notée en échec).
    error: str | None = Field(default=None, max_length=2000)


class ContentBatchResult(BaseModel):
    created: int
    duplicates: int


class ContentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    source_id: str
    external_id: str | None
    text: str
    url: str | None
    author: str | None
    published_at: datetime | None
    language: str | None
    content_hash: str | None
    shares: int | None
    views: int | None
    created_at: datetime
