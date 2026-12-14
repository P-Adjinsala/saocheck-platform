"""
Publications éditoriales autres que les fact-checks : cours d'éducation aux médias (EMI), articles et rapports.
Le contenu (présentation, modules, corps) est stocké en JSON, avec un HTML nettoyé à l'enregistrement.
"""

import uuid
from datetime import datetime
from typing import Any

from sqlalchemy import DateTime, ForeignKey, Integer, String, Text, func
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class Publication(Base):
    __tablename__ = "publications"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    # cours | article | rapport (les anciens « guide » et « ressource » sont devenus des cours)
    type: Mapped[str] = mapped_column(String(20), nullable=False, index=True)
    # draft | published | archived (publication directe, sans relecture obligatoire)
    status: Mapped[str] = mapped_column(String(20), default="draft", server_default="draft", nullable=False, index=True)
    lang: Mapped[str] = mapped_column(String(2), default="fr", server_default="fr", nullable=False, index=True)
    slug: Mapped[str] = mapped_column(String(200), nullable=False, unique=True)

    title: Mapped[str] = mapped_column(String(300), nullable=False)
    summary: Mapped[str | None] = mapped_column(Text, nullable=True)
    thematique: Mapped[str | None] = mapped_column(String(40), nullable=True)
    secondary_thematiques: Mapped[list[str]] = mapped_column(JSONB, nullable=False, default=list, server_default="[]")
    # Rubrique d'éducation aux médias (comprendre | verifier | se-proteger) et pictogramme.
    category: Mapped[str | None] = mapped_column(String(20), nullable=True)
    icon: Mapped[str | None] = mapped_column(String(40), nullable=True)
    # {"url", "alt", "caption", "credit"}
    image: Mapped[dict[str, Any] | None] = mapped_column(JSONB, nullable=True)
    # {"intro": html, "blocks": [...], "body": html, "attachments": [{"url", "name", "size", "format"}]}
    content: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False, default=dict, server_default="{}")

    author_id: Mapped[str | None] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    author_name: Mapped[str | None] = mapped_column(String(150), nullable=True)
    views: Mapped[int] = mapped_column(Integer, default=0, server_default="0", nullable=False)
    published_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True, index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False
    )

    author = relationship("User", lazy="joined")


class PublicationBackup(Base):
    """Version précédente d'une publication remplacée par une migration (ex. passage des cours au format parcours)."""

    __tablename__ = "publication_backups"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    publication_id: Mapped[str] = mapped_column(String(36), nullable=False, index=True)
    slug: Mapped[str] = mapped_column(String(200), nullable=False)
    title: Mapped[str] = mapped_column(String(300), nullable=False)
    summary: Mapped[str | None] = mapped_column(Text, nullable=True)
    content: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False)
    reason: Mapped[str] = mapped_column(String(200), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)
