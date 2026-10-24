"""
Base de référence : claims déjà vérifiés (par SaoCheck ou par d'autres plateformes de fact-checking).

Elle sert à retrouver une vérification existante quand une rumeur revient, et à entraîner les
classifieurs (type de manipulation, thématique). Elle est importée depuis le classeur consolidé
par scripts/import_reference_claims.py ; l'identifiant d'origine (BF-AC-021…) permet de la mettre à jour.
"""

import uuid
from datetime import date, datetime

from sqlalchemy import Boolean, Date, DateTime, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class ReferenceClaim(Base):
    __tablename__ = "reference_claims"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    external_id: Mapped[str] = mapped_column(String(50), nullable=False, unique=True)
    claim_text: Mapped[str] = mapped_column(Text, nullable=False)

    # Verdict éditorial SaoCheck (clé), ou None s'il n'a pas d'équivalent (« difficile à classer »).
    verdict: Mapped[str | None] = mapped_column(String(50), nullable=True, index=True)
    # Libellé du verdict tel qu'harmonisé dans la base d'origine.
    verdict_label: Mapped[str] = mapped_column(String(100), nullable=False)

    # Étiquettes d'entraînement (clés de app/ai/labels.py), None si non renseignées.
    manipulation_type: Mapped[str | None] = mapped_column(String(40), nullable=True, index=True)
    thematique: Mapped[str | None] = mapped_column(String(40), nullable=True, index=True)

    platform: Mapped[str | None] = mapped_column(String(100), nullable=True)
    dataset: Mapped[str | None] = mapped_column(String(100), nullable=True, index=True)
    country: Mapped[str | None] = mapped_column(String(100), nullable=True)
    chad_related: Mapped[bool] = mapped_column(Boolean, default=False, server_default="false", nullable=False)
    url: Mapped[str | None] = mapped_column(String(1000), nullable=True)
    reviewed_on: Mapped[date | None] = mapped_column(Date, nullable=True)
    # validé | à revalider : les lignes à revalider restent consultables mais sont exclues de l'entraînement.
    quality: Mapped[str] = mapped_column(String(30), default="validé", server_default="validé", nullable=False)

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False
    )
