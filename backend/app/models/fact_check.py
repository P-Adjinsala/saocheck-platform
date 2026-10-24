"""
Fact-check éditorial (cahier, sections 12 à 24, 28, 37, 39, 40, 43 et 45).

Les parties affichées d'un seul bloc (étapes de vérification, preuves, sources, publication originale,
contact) sont stockées en JSON : elles sont toujours lues et écrites avec l'article, et leur forme
est validée par les schémas Pydantic. Les corrections et l'historique du circuit éditorial ont leurs
propres tables, car ils sont consultés et listés séparément.
"""

import uuid
from datetime import datetime
from typing import Any

from sqlalchemy import DateTime, ForeignKey, Integer, String, Text, func
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.core.html import html_to_text


def _uuid() -> str:
    return str(uuid.uuid4())


class FactCheck(Base):
    __tablename__ = "fact_checks"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)

    # Adresse et langue. Une version anglaise est un article distinct, relié à l'original (section 37).
    slug: Mapped[str] = mapped_column(String(200), nullable=False, unique=True, index=True)
    lang: Mapped[str] = mapped_column(String(2), nullable=False, default="fr", server_default="fr", index=True)
    translation_of_id: Mapped[str | None] = mapped_column(
        String(36), ForeignKey("fact_checks.id", ondelete="SET NULL"), nullable=True, index=True
    )
    # Ancienne adresse sur le site WordPress, pour les redirections 301 (section 40).
    legacy_path: Mapped[str | None] = mapped_column(String(500), nullable=True, unique=True)

    # Affirmation interne à l'origine de la vérification (facultatif).
    claim_id: Mapped[str | None] = mapped_column(
        String(36), ForeignKey("claims.id", ondelete="SET NULL"), nullable=True, index=True
    )

    status: Mapped[str] = mapped_column(String(20), nullable=False, default="draft", server_default="draft", index=True)
    verdict: Mapped[str | None] = mapped_column(String(50), nullable=True, index=True)
    thematique: Mapped[str | None] = mapped_column(String(40), nullable=True, index=True)
    secondary_thematiques: Mapped[list[str]] = mapped_column(JSONB, nullable=False, default=list, server_default="[]")
    keywords: Mapped[list[str]] = mapped_column(JSONB, nullable=False, default=list, server_default="[]")

    # Texte de l'article.
    title: Mapped[str] = mapped_column(String(300), nullable=False)
    seo_title: Mapped[str | None] = mapped_column(String(300), nullable=True)
    meta_description: Mapped[str | None] = mapped_column(String(320), nullable=True)
    excerpt: Mapped[str | None] = mapped_column(Text, nullable=True)
    claim_statement: Mapped[str | None] = mapped_column(Text, nullable=True)  # « Ce qui est affirmé »
    context: Mapped[str | None] = mapped_column(Text, nullable=True)
    process: Mapped[list[str]] = mapped_column(JSONB, nullable=False, default=list, server_default="[]")
    evidence: Mapped[list[dict[str, Any]]] = mapped_column(JSONB, nullable=False, default=list, server_default="[]")
    sources: Mapped[list[dict[str, Any]]] = mapped_column(JSONB, nullable=False, default=list, server_default="[]")
    original_post: Mapped[dict[str, Any] | None] = mapped_column(JSONB, nullable=True)
    contact: Mapped[dict[str, Any] | None] = mapped_column(JSONB, nullable=True)
    conclusion: Mapped[str | None] = mapped_column(Text, nullable=True)

    # Image principale (section 42).
    image_url: Mapped[str | None] = mapped_column(String(1000), nullable=True)
    image_alt: Mapped[str | None] = mapped_column(String(500), nullable=True)
    image_caption: Mapped[str | None] = mapped_column(String(500), nullable=True)
    image_credit: Mapped[str | None] = mapped_column(String(300), nullable=True)

    # Responsables : fact-checker → éditeur → rédacteur en chef (section 20).
    author_id: Mapped[str | None] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True, index=True
    )
    editor_id: Mapped[str | None] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    approver_id: Mapped[str | None] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    # Noms affichés quand la personne n'a pas de compte (articles repris de l'ancien site) :
    # {"verifiedBy": "...", "editedBy": "...", "approvedBy": "..."}.
    credits: Mapped[dict[str, str] | None] = mapped_column(JSONB, nullable=True)

    published_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True, index=True)
    # Nombre de lectures de la page publique.
    views: Mapped[int] = mapped_column(Integer, default=0, server_default="0", nullable=False)
    # Date de la dernière correction ou mise à jour publiée (« Mis à jour le »).
    content_updated_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False
    )

    @property
    def word_count(self) -> int:
        """Nombre de mots du texte de l'article (durée de lecture affichée dans le tableau de bord)."""
        parts = [
            self.claim_statement or "",
            html_to_text(self.context),
            html_to_text(self.conclusion),
            *(self.process or []),
        ]
        return len(" ".join(parts).split())

    claim = relationship("Claim", back_populates="fact_checks")
    author = relationship("User", foreign_keys=[author_id], lazy="joined")
    editor = relationship("User", foreign_keys=[editor_id], lazy="joined")
    approver = relationship("User", back_populates="validated_fact_checks", foreign_keys=[approver_id], lazy="joined")
    translation_of = relationship("FactCheck", remote_side=[id], foreign_keys=[translation_of_id], lazy="joined")
    corrections = relationship(
        "FactCheckCorrection",
        back_populates="fact_check",
        cascade="all, delete-orphan",
        order_by="FactCheckCorrection.created_at",
        lazy="selectin",
    )
    events = relationship(
        "FactCheckEvent",
        back_populates="fact_check",
        cascade="all, delete-orphan",
        order_by="FactCheckEvent.created_at",
    )


class FactCheckCorrection(Base):
    """Correction ou mise à jour d'un article publié, avec l'état avant et après (section 28)."""

    __tablename__ = "fact_check_corrections"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    fact_check_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("fact_checks.id", ondelete="CASCADE"), nullable=False, index=True
    )
    kind: Mapped[str] = mapped_column(String(20), nullable=False)  # correction | mise-a-jour
    reason: Mapped[str] = mapped_column(Text, nullable=False)  # raison interne
    text: Mapped[str] = mapped_column(Text, nullable=False)  # note publiée en haut de l'article
    previous_values: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False)
    new_values: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False)
    created_by: Mapped[str | None] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False, index=True
    )

    fact_check = relationship("FactCheck", back_populates="corrections")


class FactCheckEvent(Base):
    """Historique du circuit éditorial : qui a fait passer l'article d'une étape à l'autre, et pourquoi."""

    __tablename__ = "fact_check_events"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    fact_check_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("fact_checks.id", ondelete="CASCADE"), nullable=False, index=True
    )
    actor_id: Mapped[str | None] = mapped_column(String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    action: Mapped[str] = mapped_column(String(30), nullable=False)
    from_status: Mapped[str | None] = mapped_column(String(20), nullable=True)
    to_status: Mapped[str] = mapped_column(String(20), nullable=False)
    note: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    fact_check = relationship("FactCheck", back_populates="events")
