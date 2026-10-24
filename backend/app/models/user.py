import uuid
from datetime import datetime
from typing import Any

from sqlalchemy import DateTime, ForeignKey, String, Text, func
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base

# Valeur de mot de passe d'un compte invité : aucun mot de passe ne peut y correspondre.
UNUSABLE_PASSWORD = "!"


class User(Base):
    __tablename__ = "users"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    full_name: Mapped[str] = mapped_column(String(150), nullable=False)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    role: Mapped[str] = mapped_column(
        String(30), default="analyst", server_default="analyst", nullable=False, index=True
    )
    # active | pending (inscription ou invitation pas encore validée) | disabled
    status: Mapped[str] = mapped_column(
        String(30), default="active", server_default="active", nullable=False, index=True
    )

    # Profil (page Paramètres et fiche membre).
    phone: Mapped[str | None] = mapped_column(String(40), nullable=True)
    organization: Mapped[str | None] = mapped_column(String(150), nullable=True)
    job_title: Mapped[str | None] = mapped_column(String(150), nullable=True)
    bio: Mapped[str | None] = mapped_column(Text, nullable=True)
    # Photo réduite côté navigateur, enregistrée en data URL (taille limitée par le schéma).
    avatar: Mapped[str | None] = mapped_column(Text, nullable=True)
    # Langue de l'interface et notifications : {"language": "fr", "notifications": {...}}.
    preferences: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False, default=dict, server_default="{}")

    last_login_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    # Les jetons de connexion émis avant cette date sont refusés (mot de passe changé ou réinitialisé).
    password_changed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False
    )

    created_claims = relationship("Claim", back_populates="creator", foreign_keys="Claim.created_by")
    assigned_investigations = relationship(
        "Investigation", back_populates="assignee", foreign_keys="Investigation.assigned_to"
    )
    validated_fact_checks = relationship("FactCheck", back_populates="approver", foreign_keys="FactCheck.approver_id")

    @property
    def is_active(self) -> bool:
        return self.status == "active"

    @property
    def has_password(self) -> bool:
        """Faux pour un membre invité qui n'a pas encore choisi son mot de passe."""
        return self.password_hash != UNUSABLE_PASSWORD


class PasswordToken(Base):
    """
    Lien à usage unique pour choisir un mot de passe : invitation d'un membre ou mot de passe oublié.
    Seule l'empreinte du jeton est enregistrée ; le jeton lui-même n'existe que dans le lien envoyé.
    """

    __tablename__ = "password_tokens"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    token_hash: Mapped[str] = mapped_column(String(64), nullable=False, unique=True)
    purpose: Mapped[str] = mapped_column(String(20), nullable=False)  # invite | reset
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    used_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    user = relationship("User", lazy="joined")
