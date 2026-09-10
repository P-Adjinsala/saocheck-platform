from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field, HttpUrl


class SourceBase(BaseModel):
    name: str = Field(min_length=2, max_length=150)
    type: str = Field(min_length=2, max_length=30)
    url: HttpUrl | str
    platform: str | None = Field(default=None, max_length=50)
    region: str | None = Field(default=None, max_length=100)
    active: bool = True
    reliability_score: float = Field(default=0.5, ge=0, le=1)


class SourceCreate(SourceBase):
    pass


class SourceUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=150)
    type: str | None = Field(default=None, min_length=2, max_length=30)
    url: HttpUrl | str | None = None
    platform: str | None = Field(default=None, max_length=50)
    region: str | None = Field(default=None, max_length=100)
    active: bool | None = None
    reliability_score: float | None = Field(default=None, ge=0, le=1)


class SourceOut(SourceBase):
    model_config = ConfigDict(from_attributes=True)
    id: str
    last_checked_at: datetime | None
    created_at: datetime
