"""Chiffrement des secrets enregistrés en base (jetons d'accès des sources)."""

import base64
import hashlib

from cryptography.fernet import Fernet, InvalidToken

from app.core.config import settings


def _fernet() -> Fernet:
    if settings.CREDENTIALS_KEY:
        return Fernet(settings.CREDENTIALS_KEY.encode())
    digest = hashlib.sha256(f"saocheck-credentials:{settings.SECRET_KEY}".encode()).digest()
    return Fernet(base64.urlsafe_b64encode(digest))


def encrypt_secret(value: str) -> str:
    return _fernet().encrypt(value.encode()).decode()


def decrypt_secret(value: str) -> str | None:
    """Renvoie None si la clé a changé depuis l'enregistrement."""
    try:
        return _fernet().decrypt(value.encode()).decode()
    except InvalidToken:
        return None
