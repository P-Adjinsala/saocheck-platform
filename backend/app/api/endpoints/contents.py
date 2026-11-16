from fastapi import APIRouter, HTTPException, status
from sqlalchemy import or_, select
from sqlalchemy.exc import IntegrityError

from app.api.deps import AdminUser, CurrentUser, DbSession, PageParams
from app.models.content import Content
from app.models.source import Source
from app.schemas.content import (
    ContentBatch,
    ContentBatchResult,
    ContentCreate,
    ContentOut,
)
from app.services.content_store import store_contents

router = APIRouter()


def _get_source(db: DbSession, source_id: str) -> Source:
    source = db.get(Source, source_id)
    if source is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Source introuvable")
    return source


@router.post("", response_model=ContentOut, status_code=status.HTTP_201_CREATED)
def create_content(payload: ContentCreate, db: DbSession, _: CurrentUser) -> Content:
    _get_source(db, payload.source_id)
    content = Content(**payload.model_dump(mode="json"))
    db.add(content)
    try:
        db.commit()
    except IntegrityError:
        # Seuls les doublons (même identifiant externe ou même empreinte) sont attendus ici.
        db.rollback()
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Ce contenu existe déjà") from None
    db.refresh(content)
    return content


@router.post("/batch", response_model=ContentBatchResult)
def ingest_batch(payload: ContentBatch, db: DbSession, _: AdminUser) -> ContentBatchResult:
    """
    Dépôt d'un collecteur (compte de service administrateur) : les doublons sont ignorés,
    la synchronisation est inscrite dans le journal de la source et son état mis à jour.
    """
    source = _get_source(db, payload.source_id)
    items = [item.model_dump(mode="json") for item in payload.items]
    created_ids, duplicates = store_contents(db, source, items, payload.error)
    created = len(created_ids)
    return ContentBatchResult(created=created, duplicates=duplicates)


@router.get("", response_model=list[ContentOut])
def list_contents(db: DbSession, _: CurrentUser, page: PageParams, source_id: str | None = None, q: str | None = None):
    query = select(Content)
    if source_id:
        query = query.where(Content.source_id == source_id)
    if q and q.strip():
        pattern = f"%{q.strip()[:100]}%"
        query = query.where(or_(Content.text.ilike(pattern), Content.author.ilike(pattern)))
    return db.scalars(query.order_by(Content.created_at.desc()).limit(page.limit).offset(page.offset)).all()
