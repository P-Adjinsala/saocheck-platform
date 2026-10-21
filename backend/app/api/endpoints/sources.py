from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models.source import Source
from app.models.user import User
from app.schemas.source import (
    SourceCreate,
    SourceListResponse,
    SourceOut,
    SourceUpdate,
)


router = APIRouter(tags=["Sources"])


# ============================================================
# PERMISSIONS
# ============================================================

def admin_required(
    user: User = Depends(get_current_user),
) -> User:
    """
    Vérifie que l'utilisateur connecté possède les droits
    d'administration nécessaires pour gérer les sources.
    """
    if user.role != "administrator":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Droits administrateur requis",
        )

    return user


# ============================================================
# CREATE
# ============================================================

@router.post(
    "",
    response_model=SourceOut,
    status_code=status.HTTP_201_CREATED,
)
def create_source(
    payload: SourceCreate,
    db: Session = Depends(get_db),
    _: User = Depends(admin_required),
):
    """
    Crée une nouvelle source.

    Réservé aux administrateurs.
    """
    data = payload.model_dump()

    if data.get("url") is not None:
        data["url"] = str(data["url"])

    source = Source(**data)

    db.add(source)
    db.commit()
    db.refresh(source)

    return source


# ============================================================
# LIST / SEARCH
# ============================================================

@router.get(
    "",
    response_model=SourceListResponse,
)
def list_sources(
    search: Optional[str] = Query(
        default=None,
        description="Recherche par nom, URL, plateforme ou région",
    ),
    is_active: Optional[bool] = Query(
        default=None,
        description="Filtrer selon le statut actif/inactif",
    ),
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    """
    Retourne la liste des sources accessibles aux utilisateurs
    authentifiés.

    Permet une recherche textuelle et un filtrage par statut.
    """

    query = select(Source)

    if search:
        search_pattern = f"%{search.strip()}%"

        query = query.where(
            or_(
                Source.name.ilike(search_pattern),
                Source.url.ilike(search_pattern),
                Source.platform.ilike(search_pattern),
                Source.region.ilike(search_pattern),
            )
        )

    if is_active is not None:
        query = query.where(Source.active == is_active)

    query = query.order_by(Source.created_at.desc())

    sources = db.scalars(query).all()

    total_query = select(func.count(Source.id))

    if search:
        search_pattern = f"%{search.strip()}%"

        total_query = total_query.where(
            or_(
                Source.name.ilike(search_pattern),
                Source.url.ilike(search_pattern),
                Source.platform.ilike(search_pattern),
                Source.region.ilike(search_pattern),
            )
        )

    if is_active is not None:
        total_query = total_query.where(
            Source.active == is_active
        )

    total = db.scalar(total_query) or 0

    return SourceListResponse(
        items=sources,
        total=total,
    )


# ============================================================
# GET BY ID
# ============================================================

@router.get(
    "/{source_id}",
    response_model=SourceOut,
)
def get_source(
    source_id: str,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    """
    Retourne une source précise par son identifiant.
    """
    source = db.get(Source, source_id)

    if source is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Source introuvable",
        )

    return source


# ============================================================
# UPDATE
# ============================================================

@router.patch(
    "/{source_id}",
    response_model=SourceOut,
)
def update_source(
    source_id: str,
    payload: SourceUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(admin_required),
):
    """
    Met à jour partiellement une source.

    Réservé aux administrateurs.
    """
    source = db.get(Source, source_id)

    if source is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Source introuvable",
        )

    updates = payload.model_dump(
        exclude_unset=True,
        exclude_none=True,
    )

    if "url" in updates:
        updates["url"] = str(updates["url"])

    for field, value in updates.items():
        setattr(source, field, value)

    db.commit()
    db.refresh(source)

    return source


# ============================================================
# DELETE / DEACTIVATE
# ============================================================

@router.delete(
    "/{source_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_source(
    source_id: str,
    db: Session = Depends(get_db),
    _: User = Depends(admin_required),
):
    """
    Désactive une source.

    La source n'est pas supprimée physiquement afin de préserver
    l'historique des contenus et analyses associés.
    """
    source = db.get(Source, source_id)

    if source is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Source introuvable",
        )

    source.active = False

    db.commit()

    return None