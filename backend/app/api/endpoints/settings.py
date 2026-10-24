"""Mots-clés surveillés par la veille et réglages de la plateforme."""

from fastapi import APIRouter, HTTPException, status
from sqlalchemy import and_, func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.api.deps import AdminUser, CurrentUser, DbSession
from app.core.periods import Period, period_start, previous_window
from app.models.content import Content
from app.models.settings import WatchKeyword
from app.schemas.settings import (
    KeywordCreate,
    KeywordOut,
    KeywordUpdate,
    PlatformSettings,
    PlatformSettingsUpdate,
)
from app.services.platform_settings import get_platform_settings, save_platform_settings

keywords_router = APIRouter()
settings_router = APIRouter()


def _escape_like(term: str) -> str:
    return term.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")


def keyword_hits(db: Session, keywords: list[WatchKeyword], period: Period) -> list[KeywordOut]:
    """Nombre de contenus collectés contenant chaque terme, sur la période et sur la précédente."""
    start = period_start(period)
    previous_start, previous_end = previous_window(period)
    results = []
    for keyword in keywords:
        matches = Content.text.ilike(f"%{_escape_like(keyword.term)}%", escape="\\")
        hits = db.scalar(select(func.count(Content.id)).where(matches, Content.created_at >= start)) or 0
        previous = (
            db.scalar(
                select(func.count(Content.id)).where(
                    and_(matches, Content.created_at >= previous_start, Content.created_at < previous_end)
                )
            )
            or 0
        )
        results.append(
            KeywordOut(
                id=keyword.id,
                term=keyword.term,
                active=keyword.active,
                created_at=keyword.created_at,
                hits=hits,
                previous_hits=previous,
            )
        )
    return results


@keywords_router.get("", response_model=list[KeywordOut])
def list_keywords(db: DbSession, _: CurrentUser, period: Period = "24h") -> list[KeywordOut]:
    """Mots-clés surveillés, les plus fréquents d'abord."""
    keywords = db.scalars(select(WatchKeyword).order_by(WatchKeyword.term)).all()
    results = keyword_hits(db, list(keywords), period)
    return sorted(results, key=lambda item: (not item.active, -item.hits, item.term.lower()))


@keywords_router.post("", response_model=KeywordOut, status_code=status.HTTP_201_CREATED)
def add_keyword(payload: KeywordCreate, db: DbSession, user: CurrentUser) -> KeywordOut:
    """Ajoute un terme à surveiller (toute l'équipe)."""
    term = " ".join(payload.term.split())
    if db.scalar(select(WatchKeyword.id).where(func.lower(WatchKeyword.term) == term.lower())):
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Ce mot-clé est déjà surveillé")
    keyword = WatchKeyword(term=term, created_by=user.id)
    db.add(keyword)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Ce mot-clé est déjà surveillé") from None
    db.refresh(keyword)
    return keyword_hits(db, [keyword], "24h")[0]


@keywords_router.patch("/{keyword_id}", response_model=KeywordOut)
def update_keyword(keyword_id: str, payload: KeywordUpdate, db: DbSession, _: AdminUser) -> KeywordOut:
    keyword = db.get(WatchKeyword, keyword_id)
    if keyword is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Mot-clé introuvable")
    keyword.active = payload.active
    db.commit()
    db.refresh(keyword)
    return keyword_hits(db, [keyword], "24h")[0]


@keywords_router.delete("/{keyword_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_keyword(keyword_id: str, db: DbSession, user: CurrentUser) -> None:
    """Retire un terme : par la personne qui l'a ajouté ou par un administrateur."""
    keyword = db.get(WatchKeyword, keyword_id)
    if keyword is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Mot-clé introuvable")
    if keyword.created_by != user.id and user.role != "administrator":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="Seul un administrateur peut retirer ce mot-clé"
        )
    db.delete(keyword)
    db.commit()


@settings_router.get("", response_model=PlatformSettings)
def read_settings(db: DbSession, _: CurrentUser) -> PlatformSettings:
    return get_platform_settings(db)


@settings_router.patch("", response_model=PlatformSettings)
def update_settings(payload: PlatformSettingsUpdate, db: DbSession, user: AdminUser) -> PlatformSettings:
    current = get_platform_settings(db)
    updated = current.model_copy(update=payload.model_dump(exclude_unset=True, exclude_none=True))
    return save_platform_settings(db, updated, user.id)
