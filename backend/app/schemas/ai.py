from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field


class Alternative(BaseModel):
    key: str
    label: str
    probability: float


class CategoryPrediction(BaseModel):
    key: str
    label: str
    probability: float
    # Faux si le classifieur n'a pas atteint son seuil de fiabilité à l'entraînement.
    reliable: bool = True
    alternatives: list[Alternative] = []


class SimilarItem(BaseModel):
    type: Literal["reference", "fact_check", "claim"]
    id: str
    similarity: float
    # strong : très probablement la même rumeur ; related : sujet proche.
    level: Literal["strong", "related"]
    reference: str | None = None
    title: str
    verdict: str | None = None
    verdict_label: str | None = None
    source: str | None = None
    country: str | None = None
    date: str | None = None
    # Lien externe (article d'origine) ou chemin du tableau de bord / du portail.
    url: str | None = None
    link: str | None = None
    status: str | None = None


VerdictStatus = Literal["enabled", "disabled", "unreliable", "untrained"]


class AnalysisResult(BaseModel):
    encoder: str
    # Vrai si le modèle de phrases n'a pas pu être chargé (comparaison lexicale seulement).
    degraded: bool
    matches: list[SimilarItem]
    manipulation: CategoryPrediction | None
    thematique: CategoryPrediction | None
    verdict: CategoryPrediction | None
    verdict_status: VerdictStatus


class AnalysisOut(AnalysisResult):
    id: str
    claim_id: str
    created_at: datetime


class SimilarRequest(BaseModel):
    text: str = Field(min_length=3, max_length=10_000)
    limit: int = Field(default=5, ge=1, le=10)
    exclude_claim_id: str | None = None


class HeadSummary(BaseModel):
    labels: list[str]
    reliable: bool
    macro_f1: float
    samples: int


class ClassifiersSummary(BaseModel):
    encoder: str
    trained_at: str | None
    # Faux si les classifieurs ont été entraînés avec un autre modèle de phrases : il faut réentraîner.
    compatible: bool
    heads: dict[str, HeadSummary]


class AIStatus(BaseModel):
    encoder: str
    degraded: bool
    detail: str
    thresholds: dict[str, float]
    # Éléments indexés (claims de référence, fact-checks publiés, signaux).
    indexed: dict[str, int]
    classifiers: ClassifiersSummary | None
    analysed_claims: int
    pending_claims: int
    ai_enabled: bool
    ai_verdict_enabled: bool
    # Base de connaissances de la Sandbox CfA configurée sur le serveur (clé et base renseignées).
    knowledge_base: bool = False


class KnowledgeRequest(BaseModel):
    text: str = Field(min_length=3, max_length=10_000)
    limit: int = Field(default=5, ge=1, le=10)


class KnowledgeHitOut(BaseModel):
    title: str
    excerpt: str
    score: float
    verdict: str | None
    url: str | None
    # fact_check (article SaoCheck) | reference (base de référence) | document (document de l'équipe)
    kind: str


class KnowledgeResponse(BaseModel):
    # enabled : clé et base configurées ; available : la passerelle a répondu.
    enabled: bool
    available: bool
    results: list[KnowledgeHitOut]


class BatchResult(BaseModel):
    analysed: int
    remaining: int
