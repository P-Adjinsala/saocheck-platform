import uuid
from datetime import datetime

from sqlalchemy import (
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
    UniqueConstraint,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class Content(Base):
    """Publication collectée par la veille (message, article, post) sur une source suivie."""

    __tablename__ = "contents"
    # Contraintes nommées comme dans la migration 0001 (le modèle et la base restent identiques).
    __table_args__ = (
        UniqueConstraint("source_id", "external_id", name="uq_contents_source_external_id"),
        UniqueConstraint("content_hash", name="uq_contents_content_hash"),
    )

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    source_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("sources.id", ondelete="CASCADE"), nullable=False, index=True
    )
    external_id: Mapped[str | None] = mapped_column(String(255), nullable=True)
    text: Mapped[str] = mapped_column(Text, nullable=False)
    url: Mapped[str | None] = mapped_column(String(1000), nullable=True)
    author: Mapped[str | None] = mapped_column(String(255), nullable=True)
    published_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True, index=True)
    language: Mapped[str | None] = mapped_column(String(20), nullable=True, index=True)
    content_hash: Mapped[str | None] = mapped_column(String(128), nullable=True, index=True)
    # Audience relevée par le collecteur au moment de la collecte, quand la plateforme la fournit.
    shares: Mapped[int | None] = mapped_column(Integer, nullable=True)
    views: Mapped[int | None] = mapped_column(Integer, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False, index=True
    )

    source = relationship("Source", back_populates="contents")
    claims = relationship("Claim", back_populates="content")
