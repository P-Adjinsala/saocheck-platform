from datetime import datetime
from pydantic import BaseModel, ConfigDict, EmailStr, Field


class ClaimCreate(BaseModel):
    claim_text: str = Field(min_length=5, max_length=10000)
    content_id: str | None = None
    claim_type: str = Field(default="general", max_length=50)
    platform: str | None = Field(default=None, max_length=50)
    submitter_email: EmailStr | None = None
    risk_level: str = Field(default="medium", pattern="^(low|medium|high|critical)$")


class ClaimUpdate(BaseModel):
    claim_text: str | None = Field(default=None, min_length=5, max_length=10000)
    claim_type: str | None = Field(default=None, max_length=50)
    status: str | None = Field(default=None, max_length=30)
    risk_level: str | None = Field(default=None, pattern="^(low|medium|high|critical)$")
    platform: str | None = Field(default=None, max_length=50)


class ClaimOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    content_id: str | None
    claim_text: str
    claim_type: str
    platform: str | None
    submitter_email: EmailStr | None
    status: str
    risk_level: str
    created_by: str | None
    created_at: datetime
    updated_at: datetime
