from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field


class InvestigationCreate(BaseModel):
    claim_id: str
    assigned_to: str | None = None
    priority: str = Field(default="normal", pattern="^(low|normal|high|urgent)$")


class InvestigationUpdate(BaseModel):
    assigned_to: str | None = None
    status: str | None = Field(default=None, pattern="^(open|in_review|closed)$")
    priority: str | None = Field(default=None, pattern="^(low|normal|high|urgent)$")
    decision: str | None = None


class InvestigationOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    claim_id: str
    assigned_to: str | None
    status: str
    priority: str
    decision: str | None
    created_at: datetime
    closed_at: datetime | None
