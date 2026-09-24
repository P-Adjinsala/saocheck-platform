from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.database import get_db
from app.core.security import create_access_token, hash_password, verify_password
from app.models.user import User
from app.schemas.auth import LoginRequest, Token, UserCreate, UserOut


# ============================================================
# ROUTER
# ============================================================

router = APIRouter(
    tags=["Authentication"],
)


# ============================================================
# REGISTER
# ============================================================

@router.post(
    "/register",
    response_model=Token,
    status_code=status.HTTP_201_CREATED,
)
def register(
    payload: UserCreate,
    db: Session = Depends(get_db),
):
    """Crée un nouveau compte utilisateur."""

    email = payload.email.strip().lower()
    full_name = payload.full_name.strip()

    # -------------------------
    # Validation
    # -------------------------

    if not full_name:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Le nom complet est obligatoire",
        )

    # -------------------------
    # Vérification de l'email
    # -------------------------

    existing = db.scalar(
        select(User).where(User.email == email)
    )

    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Cette adresse email est déjà utilisée",
        )

    # -------------------------
    # Création de l'utilisateur
    # -------------------------

    user = User(
        full_name=full_name,
        email=email,
        password_hash=hash_password(payload.password),
        role=payload.role,
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    return Token(
        access_token=create_access_token(user.id),
        user=UserOut.model_validate(user),
    )


# ============================================================
# LOGIN
# ============================================================

@router.post(
    "/login",
    response_model=Token,
)
def login(
    payload: LoginRequest,
    db: Session = Depends(get_db),
):
    """Authentifie un utilisateur et retourne un JWT."""

    email = payload.email.strip().lower()

    user = db.scalar(
        select(User).where(User.email == email)
    )

    # -------------------------
    # Vérification des identifiants
    # -------------------------

    if not user or not verify_password(
        payload.password,
        user.password_hash,
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Email ou mot de passe incorrect",
        )

    # -------------------------
    # Vérification du statut
    # -------------------------

    if user.status != "active":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Compte désactivé",
        )

    # -------------------------
    # Génération du token
    # -------------------------

    return Token(
        access_token=create_access_token(user.id),
        user=UserOut.model_validate(user),
    )


# ============================================================
# CURRENT USER
# ============================================================

@router.get(
    "/me",
    response_model=UserOut,
)
def me(
    current_user: User = Depends(get_current_user),
):
    """Retourne les informations de l'utilisateur connecté."""

    return current_user