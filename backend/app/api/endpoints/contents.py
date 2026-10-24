import uuid

from fastapi import APIRouter, HTTPException, status
from sqlalchemy import or_, select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.exc import IntegrityError

from app.api.deps import AdminUser, CurrentUser, DbSession, PageParams
from app.core.periods import now
from app.models.content import Content
from app.models.source import Source, SourceEvent
from app.schemas.content import (
    ContentBatch,
    ContentBatchResult,
    ContentCreate,
    ContentOut,
)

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
    created = 0
    if payload.items:
        rows = [
            {**item.model_dump(mode="json"), "id": str(uuid.uuid4()), "source_id": source.id} for item in payload.items
        ]
        statement = insert(Content).values(rows).on_conflict_do_nothing().returning(Content.id)
        created = len(db.execute(statement).all())
    duplicates = len(payload.items) - created

    source.last_checked_at = now()
    if payload.error:
        source.last_status, source.last_error = "error", payload.error
        db.add(SourceEvent(source_id=source.id, kind="error", count=created, message=payload.error))
    else:
        source.last_status, source.last_error = "ok", None
        db.add(SourceEvent(source_id=source.id, kind="sync", count=created))
    db.commit()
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
