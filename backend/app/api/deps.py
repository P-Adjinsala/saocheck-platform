from typing import Annotated

from fastapi import Depends, HTTPException, Query, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import decode_access_token
from app.models.user import User
from app.schemas.auth import UserRole

bearer = HTTPBearer(auto_error=False)

DbSession = Annotated[Session, Depends(get_db)]


def _unauthorized(detail: str) -> HTTPException:
    return HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail=detail,
        headers={"WWW-Authenticate": "Bearer"},
    )


def get_current_user(
    db: DbSession,
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer)],
) -> User:
    """Retourne l'utilisateur authentifié par le jeton Bearer."""
    if credentials is None:
        raise _unauthorized("Authentification requise")

    decoded = decode_access_token(credentials.credentials)
    if decoded is None:
        raise _unauthorized("Token invalide ou expiré")
    user_id, issued_at = decoded

    user = db.get(User, user_id)
    if user is None or not user.is_active:
        raise _unauthorized("Utilisateur introuvable ou inactif")
    # Jeton émis avant un changement de mot de passe : la session doit être rouverte.
    # Le JWT est à la seconde près ; la comparaison se fait donc à la seconde.
    if user.password_changed_at is not None and issued_at < user.password_changed_at.replace(microsecond=0):
        raise _unauthorized("Session expirée : reconnectez-vous")

    return user


CurrentUser = Annotated[User, Depends(get_current_user)]


def require_roles(*roles: UserRole):
    """Dépendance qui n'autorise que les rôles indiqués (l'administrateur est toujours autorisé)."""
    allowed = {"administrator", *roles}

    def checker(user: CurrentUser) -> User:
        if user.role not in allowed:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Droits insuffisants")
        return user

    return checker


AdminUser = Annotated[User, Depends(require_roles())]


class Pagination(BaseModel):
    limit: int
    offset: int


def get_pagination(
    limit: Annotated[int, Query(ge=1, le=100, description="Nombre d'éléments par page")] = 50,
    offset: Annotated[int, Query(ge=0, description="Nombre d'éléments à sauter")] = 0,
) -> Pagination:
    """Pagination commune des listes : aucune requête ne charge toute une table."""
    return Pagination(limit=limit, offset=offset)


PageParams = Annotated[Pagination, Depends(get_pagination)]
