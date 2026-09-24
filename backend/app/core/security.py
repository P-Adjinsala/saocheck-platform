from datetime import datetime, timedelta, timezone

from jose import JWTError, jwt
from passlib.context import CryptContext

from app.core.config import settings


pwd_context = CryptContext(
    schemes=["bcrypt"],
    deprecated="auto",
)


def verify_password(
    plain_password: str,
    password_hash: str,
) -> bool:
    """
    Vérifie qu'un mot de passe correspond à son hash.
    """
    return pwd_context.verify(
        plain_password,
        password_hash,
    )


def hash_password(password: str) -> str:
    """
    Génère le hash sécurisé d'un mot de passe.
    """
    return pwd_context.hash(password)


def create_access_token(subject: str) -> str:
    """
    Crée un JWT contenant l'identifiant de l'utilisateur.
    """
    expires = (
        datetime.now(timezone.utc)
        + timedelta(
            minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES
        )
    )

    payload = {
        "sub": subject,
        "exp": expires,
    }

    return jwt.encode(
        payload,
        settings.SECRET_KEY,
        algorithm=settings.ALGORITHM,
    )


def decode_access_token(token: str) -> str | None:
    """
    Décode un JWT et retourne le subject utilisateur.
    Retourne None si le token est invalide ou expiré.
    """
    try:
        payload = jwt.decode(
            token,
            settings.SECRET_KEY,
            algorithms=[settings.ALGORITHM],
        )

        subject = payload.get("sub")

        if not isinstance(subject, str):
            return None

        return subject

    except JWTError:
        return None