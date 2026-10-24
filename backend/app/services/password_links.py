"""
Liens à usage unique pour choisir un mot de passe (invitation d'un membre, mot de passe oublié).

Le jeton est aléatoire et seule son empreinte SHA-256 est enregistrée : une fuite de la base ne permet
pas de reconstituer les liens. Créer un nouveau lien annule les précédents du même membre.
"""

import hashlib
import secrets
from datetime import datetime, timedelta, timezone
from urllib.parse import urlencode

from sqlalchemy import select, update
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.user import PasswordToken, User


def _hash(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def create_password_link(db: Session, user: User, purpose: str) -> tuple[str, datetime]:
    """Crée un lien (sans valider la transaction) et renvoie (adresse, date d'expiration)."""
    now = datetime.now(timezone.utc)
    db.execute(
        update(PasswordToken)
        .where(PasswordToken.user_id == user.id, PasswordToken.used_at.is_(None))
        .values(used_at=now)
    )
    token = secrets.token_urlsafe(32)
    expires_at = now + timedelta(hours=settings.PASSWORD_LINK_HOURS)
    db.add(PasswordToken(user_id=user.id, token_hash=_hash(token), purpose=purpose, expires_at=expires_at))
    query = urlencode({"token": token, **({"invitation": "1"} if purpose == "invite" else {})})
    return f"{settings.SITE_URL.rstrip('/')}/reinitialiser-mot-de-passe?{query}", expires_at


def find_valid_token(db: Session, token: str) -> PasswordToken | None:
    record = db.scalar(select(PasswordToken).where(PasswordToken.token_hash == _hash(token)))
    if record is None or record.used_at is not None or record.expires_at <= datetime.now(timezone.utc):
        return None
    return record
