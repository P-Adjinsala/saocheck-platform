from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field


UserRole = Literal[
    "administrator",
    "seniorFactChecker",
    "mediaEditor",
    "analyst",
]


UserStatus = Literal[
    "active",
    "pending",
    "disabled",
]


class UserCreateAdmin(BaseModel):
    """
    Schéma utilisé par l'administration pour créer
    un nouvel utilisateur.
    """

    full_name: str = Field(
        min_length=2,
        max_length=150,
    )

    email: EmailStr

    password: str = Field(
        min_length=8,
        max_length=72,
    )

    role: UserRole = "analyst"

    status: UserStatus = "active"


class UserUpdate(BaseModel):
    """
    Schéma utilisé pour modifier un utilisateur.
    """

    full_name: str | None = Field(
        default=None,
        min_length=2,
        max_length=150,
    )

    email: EmailStr | None = None

    role: UserRole | None = None

    status: UserStatus | None = None


class UserAdminOut(BaseModel):
    """
    Représentation complète d'un utilisateur
    destinée à l'interface d'administration.
    """

    model_config = ConfigDict(
        from_attributes=True,
    )

    id: str
    full_name: str
    email: EmailStr
    role: UserRole
    status: UserStatus
    is_active: bool


class UserListResponse(BaseModel):
    """
    Réponse paginée pour la liste des utilisateurs.
    """

    items: list[UserAdminOut]
    total: int