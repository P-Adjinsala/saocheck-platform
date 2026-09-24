from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.database import get_db
from app.core.security import hash_password
from app.models.user import User
from app.schemas.user import (
    UserAdminOut,
    UserCreateAdmin,
    UserListResponse,
    UserUpdate,
)


# ============================================================
# ROUTER
# ============================================================

router = APIRouter(
    tags=["Users"],
)


# ============================================================
# AUTHORIZATION
# ============================================================

def require_administrator(
    current_user: User = Depends(get_current_user),
) -> User:
    """Vérifie que l'utilisateur connecté est administrateur."""

    if current_user.role != "administrator":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Accès réservé aux administrateurs",
        )

    return current_user


# ============================================================
# LIST USERS
# ============================================================

@router.get(
    "",
    response_model=UserListResponse,
)
def list_users(
    db: Session = Depends(get_db),
    _: User = Depends(require_administrator),
):
    """Retourne la liste des utilisateurs."""

    users = db.scalars(
        select(User).order_by(User.created_at.desc())
    ).all()

    total = db.scalar(
        select(func.count(User.id))
    ) or 0

    return UserListResponse(
        items=users,
        total=total,
    )


# ============================================================
# GET USER
# ============================================================

@router.get(
    "/{user_id}",
    response_model=UserAdminOut,
)
def get_user(
    user_id: str,
    db: Session = Depends(get_db),
    _: User = Depends(require_administrator),
):
    """Retourne un utilisateur à partir de son identifiant."""

    user = db.get(User, user_id)

    if user is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Utilisateur introuvable",
        )

    return user


# ============================================================
# CREATE USER
# ============================================================

@router.post(
    "",
    response_model=UserAdminOut,
    status_code=status.HTTP_201_CREATED,
)
def create_user(
    payload: UserCreateAdmin,
    db: Session = Depends(get_db),
    _: User = Depends(require_administrator),
):
    """Crée un nouvel utilisateur depuis l'administration."""

    email = payload.email.strip().lower()

    existing = db.scalar(
        select(User).where(User.email == email)
    )

    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Cette adresse email est déjà utilisée",
        )

    user = User(
        full_name=payload.full_name.strip(),
        email=email,
        password_hash=hash_password(payload.password),
        role=payload.role,
        status=payload.status,
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    return user


# ============================================================
# UPDATE USER
# ============================================================

@router.patch(
    "/{user_id}",
    response_model=UserAdminOut,
)
def update_user(
    user_id: str,
    payload: UserUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(require_administrator),
):
    """Modifie les informations d'un utilisateur."""

    user = db.get(User, user_id)

    if user is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Utilisateur introuvable",
        )

    updates = payload.model_dump(
        exclude_unset=True,
        exclude_none=True,
    )

    if "email" in updates:
        email = updates["email"].strip().lower()

        existing = db.scalar(
            select(User).where(
                User.email == email,
                User.id != user_id,
            )
        )

        if existing:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Cette adresse email est déjà utilisée",
            )

        updates["email"] = email

    if "full_name" in updates:
        updates["full_name"] = updates["full_name"].strip()

    for field, value in updates.items():
        setattr(user, field, value)

    db.commit()
    db.refresh(user)

    return user


# ============================================================
# DISABLE USER
# ============================================================

@router.delete(
    "/{user_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_user(
    user_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_administrator),
):
    """Désactive un utilisateur sans supprimer ses données."""

    user = db.get(User, user_id)

    if user is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Utilisateur introuvable",
        )

    if user.id == current_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Un administrateur ne peut pas désactiver son propre compte",
        )

    user.status = "disabled"

    db.commit()

    return None