from datetime import datetime
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field

from app.core.editorial import Verdict
from app.schemas.ai import AnalysisOut

InvestigationStatus = Literal["open", "in_review", "closed"]
Priority = Literal["low", "normal", "high", "urgent"]
AnalysisMode = Literal["text", "audio", "ocr", "network"]


class InvestigationCreate(BaseModel):
    claim_id: str
    assigned_to: str | None = None
    priority: Priority = "normal"


class InvestigationUpdate(BaseModel):
    assigned_to: str | None = None
    status: InvestigationStatus | None = None
    priority: Priority | None = None
    verdict: Verdict | None = None
    decision: Annotated[str, Field(max_length=10_000)] | None = None


class NetworkSeed(BaseModel):
    platform: Annotated[str, Field(max_length=30)]
    value: Annotated[str, Field(min_length=1, max_length=500)]


class AnalysisParameters(BaseModel):
    """Réglages choisis dans l'outil d'analyse (page Investigations)."""

    source_origin: Annotated[str, Field(max_length=40)] = "social"
    depth: Literal["standard", "deep"] = "standard"
    geography: Annotated[str, Field(max_length=40)] = "chad"
    seeds: list[NetworkSeed] = Field(default=[], max_length=50)


class PersonRef(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    full_name: str


class InvestigationFileOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    original_name: str
    content_type: str
    size: int
    created_at: datetime


class InvestigationOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    reference: str
    claim_id: str
    claim_reference: str
    title: str
    mode: str
    parameters: dict
    assigned_to: str | None
    assignee: PersonRef | None
    status: str
    priority: str
    verdict: str | None
    decision: str | None
    files: list[InvestigationFileOut]
    created_at: datetime
    closed_at: datetime | None
    # Dernière analyse automatique de l'affirmation (fiche d'une investigation seulement, pas les listes).
    analysis: AnalysisOut | None = None


class InvestigationPage(BaseModel):
    items: list[InvestigationOut]
    total: int
