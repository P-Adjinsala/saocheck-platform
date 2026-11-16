from datetime import datetime, timezone

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, status
from sqlalchemy import select

from app.api.deps import CurrentUser, DbSession
from app.core.rate_limit import LOGIN_LIMITS, rate_limit
from app.core.security import create_access_token, hash_password, verify_password
from app.models.user import User
from app.schemas.auth import (
    LoginRequest,
    PasswordChange,
    PasswordForgot,
    PasswordReset,
    ProfileUpdate,
    Token,
    UserCreate,
    UserOut,
)
from app.services.notifications import notify_team, send_password_link
from app.services.password_links import create_password_link, find_valid_token

router = APIRouter()

# Limites par adresse IP contre les essais de mots de passe et les demandes en série.
LOGIN_LIMIT = rate_limit("login", "Trop de tentatives de connexion. Réessayez dans quelques minutes.", LOGIN_LIMITS)
PASSWORD_LIMIT = rate_limit("password", "Trop de demandes. Réessayez dans quelques minutes.", LOGIN_LIMITS)


def _now() -> datetime:
    return datetime.now(timezone.utc)


@router.post(
    "/register",
    response_model=UserOut,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(rate_limit("register"))],
)
def register(payload: UserCreate, db: DbSession, background: BackgroundTasks) -> User:
    """
    Crée un compte « analyste » en attente de validation.

    Le compte ne peut pas se connecter tant qu'un administrateur ne l'a pas activé :
    l'inscription libre ne donne donc aucun accès aux données internes. Les administrateurs voient la demande
    dans les notifications du tableau de bord (et la reçoivent par e-mail si l'envoi est configuré).
    """
    email = payload.email.strip().lower()

    if db.scalar(select(User.id).where(User.email == email)):
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Cette adresse email est déjà utilisée")

    user = User(
        full_name=payload.full_name.strip(),
        email=email,
        password_hash=hash_password(payload.password),
        role="analyst",
        status="pending",
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    background.add_task(notify_team, "account", user.id)
    return user


@router.post("/login", response_model=Token, dependencies=[Depends(LOGIN_LIMIT)])
def login(payload: LoginRequest, db: DbSession) -> Token:
    """Authentifie un utilisateur actif et retourne un jeton d'accès."""
    email = payload.email.strip().lower()
    user = db.scalar(select(User).where(User.email == email))

    if user is None or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Email ou mot de passe incorrect")

    if user.status == "pending":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Compte en attente de validation")
    if not user.is_active:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Compte désactivé")

    user.last_login_at = _now()
    db.commit()
    db.refresh(user)
    return Token(access_token=create_access_token(user.id), user=UserOut.model_validate(user))


@router.get("/me", response_model=UserOut)
def me(current_user: CurrentUser) -> User:
    """Retourne l'utilisateur connecté."""
    return current_user


@router.patch("/me", response_model=UserOut)
def update_profile(payload: ProfileUpdate, db: DbSession, current_user: CurrentUser) -> User:
    """Met à jour son propre profil : nom, coordonnées, présentation, photo et préférences."""
    values = payload.model_dump(exclude_unset=True)
    if "full_name" in values and values["full_name"] is not None:
        values["full_name"] = values["full_name"].strip()
    elif "full_name" in values:
        del values["full_name"]  # le nom ne peut pas être vidé
    for field in ("phone", "organization", "job_title", "bio", "avatar"):
        if field in values and isinstance(values[field], str):
            values[field] = values[field].strip() or None
    if values.get("preferences") is None:
        values.pop("preferences", None)
    for field, value in values.items():
        setattr(current_user, field, value)
    db.commit()
    db.refresh(current_user)
    return current_user


@router.post("/me/password", status_code=status.HTTP_204_NO_CONTENT, dependencies=[Depends(PASSWORD_LIMIT)])
def change_password(payload: PasswordChange, db: DbSession, current_user: CurrentUser) -> None:
    """Change son mot de passe ; les autres sessions ouvertes sont fermées."""
    if not verify_password(payload.current_password, current_user.password_hash):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Le mot de passe actuel est incorrect")
    current_user.password_hash = hash_password(payload.new_password)
    current_user.password_changed_at = _now()
    db.commit()


@router.post("/password/forgot", status_code=status.HTTP_202_ACCEPTED, dependencies=[Depends(PASSWORD_LIMIT)])
def forgot_password(payload: PasswordForgot, db: DbSession, background: BackgroundTasks) -> dict[str, str]:
    """
    Envoie un lien de réinitialisation si un compte actif correspond.
    La réponse est la même dans tous les cas, pour ne pas révéler quelles adresses ont un compte.
    """
    user = db.scalar(select(User).where(User.email == payload.email.strip().lower()))
    if user is not None and user.is_active:
        link, _ = create_password_link(db, user, "reset")
        db.commit()
        background.add_task(send_password_link, user.email, user.full_name, link, "reset")
    return {"status": "received"}


@router.post("/password/reset", status_code=status.HTTP_204_NO_CONTENT, dependencies=[Depends(PASSWORD_LIMIT)])
def reset_password(payload: PasswordReset, db: DbSession) -> None:
    """Choisit un mot de passe à partir d'un lien d'invitation ou de réinitialisation, utilisable une seule fois."""
    record = find_valid_token(db, payload.token)
    if record is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Ce lien n'est plus valable. Demandez-en un nouveau.",
        )
    user = record.user
    if user.status == "disabled":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Compte désactivé")

    user.password_hash = hash_password(payload.password)
    user.password_changed_at = _now()
    # Accepter une invitation active le compte créé par un administrateur.
    if record.purpose == "invite" and user.status == "pending":
        user.status = "active"
    record.used_at = _now()
    db.commit()
