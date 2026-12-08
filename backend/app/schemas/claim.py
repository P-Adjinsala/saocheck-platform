from datetime import datetime
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, HttpUrl

from app.core.editorial import Thematique

RiskLevel = Literal["low", "medium", "high", "critical"]
ClaimStatus = Literal["pending", "in_review", "verified", "dismissed"]
ClaimOrigin = Literal["monitoring", "team", "public", "analysis"]
Platform = Annotated[str, Field(max_length=50)]


class ClaimCreate(BaseModel):
    title: Annotated[str, Field(min_length=3, max_length=300)] | None = None
    claim_text: str = Field(min_length=5, max_length=10000)
    content_id: str | None = None
    claim_type: str = Field(default="general", max_length=50)
    thematique: Thematique | None = None
    platform: Platform | None = None
    source_url: HttpUrl | None = None
    submitter_email: EmailStr | None = None
    risk_level: RiskLevel = "medium"
    # Une affirmation créée depuis la veille porte l'origine « monitoring » ; sinon « team ».
    origin: Literal["monitoring", "team"] = "team"


class ClaimUpdate(BaseModel):
    title: Annotated[str, Field(min_length=3, max_length=300)] | None = None
    claim_text: str | None = Field(default=None, min_length=5, max_length=10000)
    claim_type: str | None = Field(default=None, max_length=50)
    thematique: Thematique | None = None
    status: ClaimStatus | None = None
    risk_level: RiskLevel | None = None
    platform: Platform | None = None


class ClaimOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    reference: str
    content_id: str | None
    title: str | None
    claim_text: str
    claim_type: str
    thematique: str | None
    platform: str | None
    source_url: str | None
    origin: str
    submitter_email: EmailStr | None
    status: str
    risk_level: str
    created_by: str | None
    created_at: datetime
    updated_at: datetime


class SignalMatch(BaseModel):
    """Vérification existante très proche (analyse automatique) : la rumeur a sans doute déjà été traitée."""

    similarity: float
    title: str
    reference: str | None
    verdict: str | None
    verdict_label: str | None
    source: str | None
    link: str | None
    url: str | None


class SignalOut(BaseModel):
    """Affirmation telle qu'affichée dans la veille : audience, analyse automatique, verdict éventuel."""

    id: str
    reference: str
    title: str
    claim_text: str
    thematique: str | None
    platform: str | None
    source_name: str | None
    url: str | None
    origin: str
    status: str
    risk_level: str
    shares: int | None
    views: int | None
    # Dernière analyse automatique (modèle d'IA).
    confidence: float | None
    prediction: str | None
    match: SignalMatch | None = None
    # Verdict de l'investigation ou du fact-check publié, s'il existe.
    verdict: str | None
    analyst: str | None
    investigation_id: str | None
    created_at: datetime


class SignalPage(BaseModel):
    items: list[SignalOut]
    total: int
    # Nombre de signaux par niveau de risque avec les mêmes filtres, sauf le niveau de risque
    # (compteurs des boutons de filtre de la veille).
    risk_counts: dict[str, int] | None = None
