from datetime import datetime
from typing import Annotated, Literal

from pydantic import AfterValidator, BaseModel, ConfigDict, EmailStr, Field

from app.core.security import MAX_PASSWORD_BYTES

UserRole = Literal["administrator", "seniorFactChecker", "mediaEditor", "analyst"]
UserStatus = Literal["active", "pending", "disabled"]
InterfaceLanguage = Literal["fr", "en", "ar"]


def _check_password_bytes(value: str) -> str:
    # bcrypt ignore tout ce qui dépasse 72 octets : un caractère accentué compte pour 2 octets.
    if len(value.encode("utf-8")) > MAX_PASSWORD_BYTES:
        raise ValueError("Le mot de passe ne doit pas dépasser 72 octets.")
    return value


Password = Annotated[str, Field(min_length=8, max_length=MAX_PASSWORD_BYTES), AfterValidator(_check_password_bytes)]
FullName = Annotated[str, Field(min_length=2, max_length=150)]
OptionalShort = Annotated[str, Field(max_length=150)] | None

# Photo de profil réduite par le navigateur (data URL d'une image, 300 Ko au plus).
Avatar = Annotated[str, Field(max_length=400_000, pattern=r"^data:image/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$")]


class NotificationPreferences(BaseModel):
    realtime: bool = True
    critical: bool = True
    weekly: bool = False


class Preferences(BaseModel):
    language: InterfaceLanguage = "fr"
    notifications: NotificationPreferences = NotificationPreferences()


class UserCreate(BaseModel):
    """Inscription publique : le compte est créé en attente de validation par un administrateur."""

    full_name: FullName
    email: EmailStr
    password: Password


class UserOut(BaseModel):
    """Compte connecté (/auth/me) : identité, rôle et profil."""

    model_config = ConfigDict(from_attributes=True)

    id: str
    full_name: str
    email: EmailStr
    role: UserRole
    status: UserStatus
    is_active: bool
    phone: str | None = None
    organization: str | None = None
    job_title: str | None = None
    bio: str | None = None
    avatar: str | None = None
    preferences: Preferences = Preferences()
    last_login_at: datetime | None = None
    created_at: datetime | None = None


class ProfileUpdate(BaseModel):
    """Modification de son propre profil (page Paramètres). L'e-mail et le rôle sont gérés par l'administration."""

    full_name: FullName | None = None
    phone: Annotated[str, Field(max_length=40)] | None = None
    organization: OptionalShort = None
    job_title: OptionalShort = None
    bio: Annotated[str, Field(max_length=1000)] | None = None
    # Chaîne vide : retirer la photo.
    avatar: Avatar | Literal[""] | None = None
    preferences: Preferences | None = None


class PasswordChange(BaseModel):
    current_password: str = Field(max_length=256)
    new_password: Password


class PasswordForgot(BaseModel):
    email: EmailStr


class PasswordReset(BaseModel):
    token: str = Field(min_length=20, max_length=200)
    password: Password


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(max_length=256)


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut
