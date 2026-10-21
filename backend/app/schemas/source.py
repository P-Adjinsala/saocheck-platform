from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, HttpUrl


SourceType = Literal[
    "website",
    "social_media",
    "telegram",
    "rss",
    "radio_tv",
    "whatsapp",
    "other",
]


SourcePlatform = Literal[
    "twitter",
    "facebook",
    "telegram",
    "rss",
    "radio",
    "tv",
    "whatsapp",
    "website",
    "other",
]


class SourceBase(BaseModel):
    name: str = Field(
        min_length=2,
        max_length=150,
    )

    type: SourceType

    url: HttpUrl | str

    platform: SourcePlatform | None = None

    region: str | None = Field(
        default=None,
        max_length=100,
    )

    active: bool = True

    reliability_score: float = Field(
        default=0.5,
        ge=0,
        le=1,
    )


class SourceCreate(SourceBase):
    pass


class SourceUpdate(BaseModel):
    name: str | None = Field(
        default=None,
        min_length=2,
        max_length=150,
    )

    type: SourceType | None = None

    url: HttpUrl | str | None = None

    platform: SourcePlatform | None = None

    region: str | None = Field(
        default=None,
        max_length=100,
    )

    active: bool | None = None

    reliability_score: float | None = Field(
        default=None,
        ge=0,
        le=1,
    )


class SourceOut(SourceBase):
    model_config = ConfigDict(from_attributes=True)

    id: str

    last_checked_at: datetime | None

    created_at: datetime


class SourceListResponse(BaseModel):
    items: list[SourceOut]
    total: int