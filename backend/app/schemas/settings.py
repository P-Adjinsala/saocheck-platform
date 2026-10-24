from datetime import datetime
from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field

Term = Annotated[str, Field(min_length=2, max_length=100)]


class KeywordCreate(BaseModel):
    term: Term


class KeywordUpdate(BaseModel):
    active: bool


class KeywordOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    term: str
    active: bool
    created_at: datetime
    # Contenus collectés qui contiennent le terme sur la période, et sur la période précédente.
    hits: int = 0
    previous_hits: int = 0


class PlatformSettings(BaseModel):
    """Réglages modifiables depuis l'administration."""

    # Score de risque (en %) à partir duquel l'analyse automatique lève une alerte.
    alert_threshold: int = Field(default=85, ge=50, le=100)
    # Analyse automatique des nouveaux contenus par le modèle d'IA.
    ai_enabled: bool = True
    # Verdict suggéré par le modèle : affiché seulement si activé ici ET si le modèle a été jugé fiable.
    ai_verdict_enabled: bool = False


class PlatformSettingsUpdate(BaseModel):
    alert_threshold: int | None = Field(default=None, ge=50, le=100)
    ai_enabled: bool | None = None
    ai_verdict_enabled: bool | None = None
