from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models.content import Content
from app.models.source import Source
from app.models.user import User
from app.schemas.content import ContentCreate, ContentOut

router = APIRouter(prefix="/contents", tags=["Contents"])

@router.post("", response_model=ContentOut, status_code=status.HTTP_201_CREATED)
def create_content(payload: ContentCreate, db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    if not db.get(Source, payload.source_id):
        raise HTTPException(status_code=404, detail="Source introuvable")
    content = Content(**payload.model_dump())
    if content.url is not None:
        content.url = str(content.url)
    db.add(content)
    try:
        db.commit()
    except Exception:
        db.rollback()
        raise HTTPException(status_code=409, detail="Ce contenu existe déjà")
    db.refresh(content)
    return content

@router.get("", response_model=list[ContentOut])
def list_contents(db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    return db.scalars(select(Content).order_by(Content.created_at.desc())).all()
