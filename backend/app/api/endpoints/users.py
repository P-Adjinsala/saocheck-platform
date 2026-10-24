from datetime import datetime, timezone
from typing import Annotated

from fastapi import APIRouter, BackgroundTasks, HTTPException, Query, status
from sqlalchemy import Select, func, or_, select

from app.api.deps import AdminUser, DbSession, PageParams
from app.core.config import settings
from app.core.security import hash_password
from app.models.user import UNUSABLE_PASSWORD, User
from app.schemas.auth import UserRole, UserStatus
from app.schemas.user import (
    Invitation,
    UserAdminOut,
    UserCreateAdmin,
    UserCreatedOut,
    UserListResponse,
    UserUpdate,
)
from app.services.notifications import send_password_link
from app.services.password_links import create_password_link

# Toutes les routes de ce module sont réservées aux administrateurs.
router = APIRouter()


def _get_user_or_404(db: DbSession, user_id: str) -> User:
    user = db.get(User, user_id)
    if user is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Utilisateur introuvable")
    return user


def _ensure_email_available(db: DbSession, email: str, exclude_id: str | None = None) -> None:
    query = select(User.id).where(User.email == email)
    if exclude_id:
        query = query.where(User.id != exclude_id)
    if db.scalar(query):
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Cette adresse email est déjà utilisée")


def _clean(value: str | None) -> str | None:
    return value.strip() or None if isinstance(value, str) else value


def _filters(query: Select, search: str | None, role: UserRole | None, status_filter: UserStatus | None) -> Select:
    if search and search.strip():
        pattern = f"%{search.strip()}%"
        query = query.where(or_(User.full_name.ilike(pattern), User.email.ilike(pattern)))
    if role:
        query = query.where(User.role == role)
    if status_filter:
        query = query.where(User.status == status_filter)
    return query


def _invite(db: DbSession, user: User, background: BackgroundTasks) -> Invitation:
    """
    Crée un lien d'invitation ; il est envoyé par e-mail si l'envoi est configuré,
    sinon renvoyé à l'administrateur.
    """
    link, expires_at = create_password_link(db, user, "invite")
    if settings.email_enabled:
        background.add_task(send_password_link, user.email, user.full_name, link, "invite")
        return Invitation(sent=True, expires_at=expires_at)
    return Invitation(sent=False, link=link, expires_at=expires_at)


@router.get("", response_model=UserListResponse)
def list_users(
    db: DbSession,
    _: AdminUser,
    page: PageParams,
    search: Annotated[str | None, Query(max_length=100)] = None,
    role: UserRole | None = None,
    status_filter: Annotated[UserStatus | None, Query(alias="status")] = None,
) -> UserListResponse:
    users = db.scalars(
        _filters(select(User), search, role, status_filter)
        .order_by(User.created_at.desc())
        .limit(page.limit)
        .offset(page.offset)
    ).all()
    total = db.scalar(_filters(select(func.count(User.id)), search, role, status_filter)) or 0
    return UserListResponse(items=users, total=total)


@router.get("/{user_id}", response_model=UserAdminOut)
def get_user(user_id: str, db: DbSession, _: AdminUser) -> User:
    return _get_user_or_404(db, user_id)


@router.post("", response_model=UserCreatedOut, status_code=status.HTTP_201_CREATED)
def create_user(payload: UserCreateAdmin, db: DbSession, _: AdminUser, background: BackgroundTasks) -> UserCreatedOut:
    """
    Ajoute un membre. Avec une invitation, le compte reste « en attente » jusqu'à ce que le membre
    choisisse son mot de passe à partir du lien reçu.
    """
    email = payload.email.strip().lower()
    _ensure_email_available(db, email)

    invited = payload.access == "invite"
    user = User(
        full_name=payload.full_name.strip(),
        email=email,
        password_hash=UNUSABLE_PASSWORD if invited else hash_password(payload.password or ""),
        role=payload.role,
        status="pending" if invited else payload.status,
        phone=_clean(payload.phone),
        organization=_clean(payload.organization),
        job_title=_clean(payload.job_title),
    )
    db.add(user)
    db.flush()
    invitation = _invite(db, user, background) if invited else None
    db.commit()
    db.refresh(user)
    return UserCreatedOut(**UserAdminOut.model_validate(user).model_dump(), invitation=invitation)


@router.post("/{user_id}/invitation", response_model=Invitation)
def resend_invitation(user_id: str, db: DbSession, _: AdminUser, background: BackgroundTasks) -> Invitation:
    """Envoie un nouveau lien à un membre invité qui n'a pas encore choisi son mot de passe."""
    user = _get_user_or_404(db, user_id)
    if user.has_password:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Ce membre a déjà choisi son mot de passe")
    if user.status == "disabled":
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Réactivez d'abord ce compte")
    invitation = _invite(db, user, background)
    db.commit()
    return invitation


@router.patch("/{user_id}", response_model=UserAdminOut)
def update_user(user_id: str, payload: UserUpdate, db: DbSession, current_user: AdminUser) -> User:
    user = _get_user_or_404(db, user_id)
    updates = payload.model_dump(exclude_unset=True)
    for field in ("full_name", "email", "role", "status", "password"):
        if updates.get(field) is None:
            updates.pop(field, None)

    # Un administrateur ne peut pas se retirer ses propres droits : la plateforme resterait sans administrateur.
    if user.id == current_user.id and (
        updates.get("role", "administrator") != "administrator" or updates.get("status", "active") != "active"
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Un administrateur ne peut pas modifier son propre rôle ni désactiver son compte",
        )

    if "email" in updates:
        updates["email"] = updates["email"].strip().lower()
        _ensure_email_available(db, updates["email"], exclude_id=user_id)
    if "full_name" in updates:
        updates["full_name"] = updates["full_name"].strip()
    for field in ("phone", "organization", "job_title"):
        if field in updates:
            updates[field] = _clean(updates[field])
    if "password" in updates:
        user.password_hash = hash_password(updates.pop("password"))
        user.password_changed_at = datetime.now(timezone.utc)
    if updates.get("status") == "active" and not user.has_password:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=(
                "Ce membre n'a pas encore choisi son mot de passe : renvoyez-lui l'invitation ou fixez un mot de passe"
            ),
        )

    for field, value in updates.items():
        setattr(user, field, value)

    db.commit()
    db.refresh(user)
    return user


@router.delete("/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_user(user_id: str, db: DbSession, current_user: AdminUser) -> None:
    """
    Supprime un compte qui n'a jamais servi (invitation non acceptée, inscription refusée).
    Un compte déjà utilisé se désactive plutôt (PATCH status=disabled) : son historique reste attribué.
    """
    user = _get_user_or_404(db, user_id)
    if user.id == current_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Un administrateur ne peut pas supprimer son propre compte",
        )
    if user.last_login_at is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Ce compte a déjà été utilisé : désactivez-le pour conserver son historique",
        )
    db.delete(user)
    db.commit()
