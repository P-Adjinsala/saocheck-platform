from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field, HttpUrl


class ContentCreate(BaseModel):
    source_id: str
    external_id: str | None = Field(default=None, max_length=255)
    text: str = Field(min_length=1)
    url: HttpUrl | str | None = None
    author: str | None = Field(default=None, max_length=255)
    published_at: datetime | None = None
    language: str | None = Field(default=None, max_length=20)
    content_hash: str | None = Field(default=None, max_length=128)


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
    created_at: datetime
