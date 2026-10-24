from datetime import datetime
from typing import Annotated

from pydantic import BaseModel, Field

from app.schemas.claim import RiskLevel


class AlertCreate(BaseModel):
    claim_id: str
    risk_level: RiskLevel = "high"
    title: Annotated[str, Field(min_length=3, max_length=255)] | None = None
    message: Annotated[str, Field(min_length=3, max_length=5000)]


class AlertUpdate(BaseModel):
    acknowledged: bool


class AlertOut(BaseModel):
    id: str
    reference: str
    claim_id: str
    claim_reference: str
    risk_level: str
    title: str
    message: str
    platform: str | None
    source_name: str | None
    confidence: float | None
    acknowledged: bool
    acknowledged_at: datetime | None
    created_at: datetime


class AlertPage(BaseModel):
    items: list[AlertOut]
    total: int
