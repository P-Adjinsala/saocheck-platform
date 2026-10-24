from datetime import datetime
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, model_validator

from app.schemas.auth import FullName, OptionalShort, Password, UserRole, UserStatus


class UserCreateAdmin(BaseModel):
    """
    Création d'un membre depuis l'administration.

    - access « invite » : le membre reçoit un lien pour choisir son mot de passe (compte en attente jusque-là) ;
    - access « password » : l'administrateur fixe un mot de passe provisoire.
    """

    full_name: FullName
    email: EmailStr
    role: UserRole = "analyst"
    status: UserStatus = "active"
    access: Literal["invite", "password"] = "password"
    password: Password | None = None
    phone: Annotated[str, Field(max_length=40)] | None = None
    organization: OptionalShort = None
    job_title: OptionalShort = None

    @model_validator(mode="after")
    def password_required(self) -> "UserCreateAdmin":
        if self.access == "password" and not self.password:
            raise ValueError("Indiquez un mot de passe, ou choisissez l'invitation par e-mail.")
        return self


class UserUpdate(BaseModel):
    """Modification d'un membre depuis l'administration."""

    full_name: FullName | None = None
    email: EmailStr | None = None
    role: UserRole | None = None
    status: UserStatus | None = None
    phone: Annotated[str, Field(max_length=40)] | None = None
    organization: OptionalShort = None
    job_title: OptionalShort = None
    # Nouveau mot de passe provisoire (facultatif).
    password: Password | None = None


class UserAdminOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    full_name: str
    email: EmailStr
    role: UserRole
    status: UserStatus
    is_active: bool
    phone: str | None
    organization: str | None
    job_title: str | None
    avatar: str | None
    # Faux tant qu'un membre invité n'a pas choisi son mot de passe.
    has_password: bool
    last_login_at: datetime | None
    created_at: datetime


class Invitation(BaseModel):
    """Résultat d'une invitation : le lien n'est renvoyé que s'il n'a pas pu être envoyé par e-mail."""

    sent: bool
    link: str | None = None
    expires_at: datetime


class UserCreatedOut(UserAdminOut):
    invitation: Invitation | None = None


class UserListResponse(BaseModel):
    items: list[UserAdminOut]
    total: int
