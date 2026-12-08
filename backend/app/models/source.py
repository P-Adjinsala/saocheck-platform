"""
Source suivie par la veille (compte X, page Facebook, canal Telegram, flux RSS…).

La collecte elle-même est faite par des collecteurs externes qui déposent les contenus via l'API
(POST /contents/batch) ; chaque dépôt, erreur ou test de connexion est inscrit dans le journal
de la source (SourceEvent). Le jeton d'accès éventuel est chiffré et n'est jamais renvoyé.
"""

import uuid
from datetime import datetime

from sqlalchemy import Boolean, DateTime, Float, ForeignKey, Integer, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class Source(Base):
    __tablename__ = "sources"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    name: Mapped[str] = mapped_column(String(150), nullable=False, index=True)
    type: Mapped[str] = mapped_column(String(30), nullable=False, index=True)
    url: Mapped[str] = mapped_column(String(1000), nullable=False)
    platform: Mapped[str | None] = mapped_column(String(50), nullable=True, index=True)
    # Identifiant saisi (@compte, page, canal, adresse du flux).
    identifier: Mapped[str | None] = mapped_column(String(255), nullable=True)
    # Flux RSS/Atom qui reprend les publications d'une page de réseau social (service de conversion
    # comme RSS.app ou FetchRSS) : s'il est renseigné, la collecte intégrée lit ce flux.
    feed_url: Mapped[str | None] = mapped_column(String(1000), nullable=True)
    category: Mapped[str | None] = mapped_column(String(40), nullable=True)
    region: Mapped[str | None] = mapped_column(String(100), nullable=True, index=True)
    # realtime | fifteenMinutes | hourly | daily
    frequency: Mapped[str] = mapped_column(String(20), default="hourly", server_default="hourly", nullable=False)
    credentials_encrypted: Mapped[str | None] = mapped_column(Text, nullable=True)

    active: Mapped[bool] = mapped_column(Boolean, default=True, server_default="true", nullable=False, index=True)
    reliability_score: Mapped[float] = mapped_column(Float, default=0.5, server_default="0.5", nullable=False)
    # never (jamais synchronisée) | ok | error
    last_status: Mapped[str] = mapped_column(String(20), default="never", server_default="never", nullable=False)
    last_error: Mapped[str | None] = mapped_column(Text, nullable=True)
    last_checked_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    contents = relationship("Content", back_populates="source", cascade="all, delete-orphan")
    events = relationship("SourceEvent", back_populates="source", cascade="all, delete-orphan")

    @property
    def has_credentials(self) -> bool:
        return bool(self.credentials_encrypted)


class SourceEvent(Base):
    """Journal d'une source : synchronisation (nombre de contenus reçus), alertes, erreurs, tests."""

    __tablename__ = "source_events"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    source_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("sources.id", ondelete="CASCADE"), nullable=False, index=True
    )
    # sync | alerts | error | test
    kind: Mapped[str] = mapped_column(String(20), nullable=False)
    count: Mapped[int] = mapped_column(Integer, default=0, server_default="0", nullable=False)
    message: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False, index=True
    )

    source = relationship("Source", back_populates="events", lazy="joined")
