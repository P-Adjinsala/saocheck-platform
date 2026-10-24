"""
Affirmation à vérifier (« signal » dans la veille).

Une affirmation vient de la veille automatique (un contenu collecté), d'un membre de l'équipe
(« Soumettre un fait », outil d'analyse) ou d'une soumission du public. Son numéro (SIG-0042)
est attribué par la base et sert de référence dans les échanges de l'équipe.
"""

import uuid
from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Identity, Integer, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class Claim(Base):
    __tablename__ = "claims"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    number: Mapped[int] = mapped_column(Integer, Identity(), unique=True, nullable=False)
    content_id: Mapped[str | None] = mapped_column(
        String(36), ForeignKey("contents.id", ondelete="SET NULL"), nullable=True, index=True
    )

    title: Mapped[str | None] = mapped_column(String(300), nullable=True)
    claim_text: Mapped[str] = mapped_column(Text, nullable=False)
    claim_type: Mapped[str] = mapped_column(String(50), default="general", nullable=False, index=True)
    thematique: Mapped[str | None] = mapped_column(String(40), nullable=True, index=True)
    platform: Mapped[str | None] = mapped_column(String(50), nullable=True, index=True)
    source_url: Mapped[str | None] = mapped_column(String(1000), nullable=True)
    # monitoring (veille) | team (équipe) | public (soumission du public) | analysis (outil d'analyse)
    origin: Mapped[str] = mapped_column(String(20), default="team", server_default="team", nullable=False, index=True)
    submitter_email: Mapped[str | None] = mapped_column(String(255), nullable=True)

    status: Mapped[str] = mapped_column(String(30), default="pending", nullable=False, index=True)
    risk_level: Mapped[str] = mapped_column(String(30), default="medium", nullable=False, index=True)
    created_by: Mapped[str | None] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True, index=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False, index=True
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False
    )

    content = relationship("Content", back_populates="claims")
    creator = relationship("User", back_populates="created_claims", foreign_keys=[created_by])
    investigations = relationship("Investigation", back_populates="claim", cascade="all, delete-orphan")
    ai_analyses = relationship(
        "AIAnalysis", back_populates="claim", cascade="all, delete-orphan", order_by="AIAnalysis.created_at"
    )
    alerts = relationship("Alert", back_populates="claim", cascade="all, delete-orphan")
    # Un fact-check publié survit à la suppression de l'affirmation interne (clé mise à NULL).
    fact_checks = relationship("FactCheck", back_populates="claim", passive_deletes=True)

    @property
    def reference(self) -> str:
        return f"SIG-{self.number:04d}" if self.number else ""
