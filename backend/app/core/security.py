from datetime import datetime, timedelta, timezone

import bcrypt
import jwt

from app.core.config import settings

# bcrypt ne prend en compte que les 72 premiers octets d'un mot de passe.
MAX_PASSWORD_BYTES = 72


def hash_password(password: str) -> str:
    """Retourne le hash bcrypt d'un mot de passe."""
    secret = password.encode("utf-8")
    if len(secret) > MAX_PASSWORD_BYTES:
        raise ValueError("Le mot de passe dépasse 72 octets.")
    return bcrypt.hashpw(secret, bcrypt.gensalt()).decode("utf-8")


def verify_password(plain_password: str, password_hash: str) -> bool:
    """Vérifie qu'un mot de passe correspond à son hash, sans jamais lever d'exception."""
    secret = plain_password.encode("utf-8")
    if len(secret) > MAX_PASSWORD_BYTES:
        return False
    try:
        return bcrypt.checkpw(secret, password_hash.encode("utf-8"))
    except ValueError:
        # Hash mal formé en base : on refuse la connexion plutôt que de répondre 500.
        return False


def create_access_token(subject: str) -> str:
    """Crée un JWT signé contenant l'identifiant de l'utilisateur."""
    now = datetime.now(timezone.utc)
    payload = {
        "sub": subject,
        "iat": now,
        "exp": now + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES),
        "type": "access",
    }
    return jwt.encode(payload, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


def decode_access_token(token: str) -> tuple[str, datetime] | None:
    """Retourne (identifiant, date d'émission) d'un JWT valide, ou None s'il est invalide ou expiré."""
    try:
        payload = jwt.decode(
            token,
            settings.SECRET_KEY,
            algorithms=[settings.ALGORITHM],
            options={"require": ["sub", "exp", "iat"]},
        )
    except jwt.PyJWTError:
        return None

    subject = payload.get("sub")
    issued_at = payload.get("iat")
    if payload.get("type") != "access" or not isinstance(subject, str) or not isinstance(issued_at, (int, float)):
        return None
    return subject, datetime.fromtimestamp(issued_at, tz=timezone.utc)
