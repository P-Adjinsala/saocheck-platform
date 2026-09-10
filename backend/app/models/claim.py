import uuid
from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class Claim(Base):
    __tablename__ = "claims"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    content_id: Mapped[str | None] = mapped_column(String(36), ForeignKey("contents.id", ondelete="SET NULL"), nullable=True, index=True)
    claim_text: Mapped[str] = mapped_column(Text, nullable=False)
    claim_type: Mapped[str] = mapped_column(String(50), default="general", nullable=False, index=True)
    platform: Mapped[str | None] = mapped_column(String(50), nullable=True)
    submitter_email: Mapped[str | None] = mapped_column(String(255), nullable=True)
    status: Mapped[str] = mapped_column(String(30), default="pending", nullable=False, index=True)
    risk_level: Mapped[str] = mapped_column(String(30), default="medium", nullable=False, index=True)
    created_by: Mapped[str | None] = mapped_column(String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True, index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    content = relationship("Content", back_populates="claims")
    creator = relationship("User", back_populates="created_claims", foreign_keys=[created_by])
    investigations = relationship("Investigation", back_populates="claim", cascade="all, delete-orphan")
    ai_analyses = relationship("AIAnalysis", back_populates="claim", cascade="all, delete-orphan")
    alerts = relationship("Alert", back_populates="claim", cascade="all, delete-orphan")
    fact_checks = relationship("FactCheck", back_populates="claim", cascade="all, delete-orphan")
