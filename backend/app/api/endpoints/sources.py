from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models.source import Source
from app.models.user import User
from app.schemas.source import SourceCreate, SourceOut, SourceUpdate

router = APIRouter(prefix="/sources", tags=["Sources"])


def admin_required(user: User = Depends(get_current_user)) -> User:
    if user.role not in {"admin", "super_admin"}:
        raise HTTPException(status_code=403, detail="Droits administrateur requis")
    return user


@router.post("", response_model=SourceOut, status_code=status.HTTP_201_CREATED)
def create_source(payload: SourceCreate, db: Session = Depends(get_db), _: User = Depends(admin_required)):
    source = Source(**payload.model_dump())
    source.url = str(source.url)
    db.add(source)
    db.commit()
    db.refresh(source)
    return source


@router.get("", response_model=list[SourceOut])
def list_sources(db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    return db.scalars(select(Source).order_by(Source.created_at.desc())).all()


@router.get("/{source_id}", response_model=SourceOut)
def get_source(source_id: str, db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    source = db.get(Source, source_id)
    if not source:
        raise HTTPException(status_code=404, detail="Source introuvable")
    return source


@router.put("/{source_id}", response_model=SourceOut)
def update_source(source_id: str, payload: SourceUpdate, db: Session = Depends(get_db), _: User = Depends(admin_required)):
    source = db.get(Source, source_id)
    if not source:
        raise HTTPException(status_code=404, detail="Source introuvable")
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(source, key, str(value) if key == "url" and value is not None else value)
    db.commit()
    db.refresh(source)
    return source


@router.delete("/{source_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_source(source_id: str, db: Session = Depends(get_db), _: User = Depends(admin_required)):
    source = db.get(Source, source_id)
    if not source:
        raise HTTPException(status_code=404, detail="Source introuvable")
    db.delete(source)
    db.commit()
