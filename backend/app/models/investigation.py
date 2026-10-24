"""
Investigation : analyse d'une affirmation par l'équipe (texte, audio, document, réseau de comptes).

Le numéro (INV-0118) est attribué par la base. Le verdict proposé reprend les clés éditoriales ;
il est posé par l'équipe ou proposé par le modèle d'IA, puis repris dans le fact-check publié.
"""

import uuid
from datetime import datetime
from typing import Any

from sqlalchemy import DateTime, ForeignKey, Identity, Integer, String, Text, func
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class Investigation(Base):
    __tablename__ = "investigations"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    number: Mapped[int] = mapped_column(Integer, Identity(), unique=True, nullable=False)
    claim_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("claims.id", ondelete="CASCADE"), nullable=False, index=True
    )
    assigned_to: Mapped[str | None] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True, index=True
    )
    created_by: Mapped[str | None] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )

    # text | audio | ocr | network
    mode: Mapped[str] = mapped_column(String(20), default="text", server_default="text", nullable=False)
    # Paramètres de l'analyse : origine, profondeur, zone géographique, comptes à cartographier.
    parameters: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False, default=dict, server_default="{}")

    status: Mapped[str] = mapped_column(String(30), default="open", nullable=False, index=True)
    priority: Mapped[str] = mapped_column(String(30), default="normal", nullable=False, index=True)
    verdict: Mapped[str | None] = mapped_column(String(50), nullable=True)
    decision: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False, index=True
    )
    closed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    claim = relationship("Claim", back_populates="investigations", lazy="joined")
    assignee = relationship("User", back_populates="assigned_investigations", foreign_keys=[assigned_to], lazy="joined")
    evidence = relationship("Evidence", back_populates="investigation", cascade="all, delete-orphan")
    files = relationship(
        "InvestigationFile", back_populates="investigation", cascade="all, delete-orphan", lazy="selectin"
    )

    @property
    def reference(self) -> str:
        return f"INV-{self.number:04d}" if self.number else ""


class InvestigationFile(Base):
    """Fichier analysé (enregistrement audio, image ou document), stocké hors du dossier public."""

    __tablename__ = "investigation_files"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    investigation_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("investigations.id", ondelete="CASCADE"), nullable=False, index=True
    )
    original_name: Mapped[str] = mapped_column(String(255), nullable=False)
    storage_path: Mapped[str] = mapped_column(String(500), nullable=False, unique=True)
    content_type: Mapped[str] = mapped_column(String(100), nullable=False)
    size: Mapped[int] = mapped_column(Integer, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    investigation = relationship("Investigation", back_populates="files")
