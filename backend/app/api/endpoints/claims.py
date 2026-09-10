from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models.claim import Claim
from app.models.content import Content
from app.models.user import User
from app.schemas.claim import ClaimCreate, ClaimOut, ClaimUpdate

router = APIRouter(prefix="/claims", tags=["Claims"])


@router.post("", response_model=ClaimOut, status_code=status.HTTP_201_CREATED)
def create_claim(payload: ClaimCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if payload.content_id and not db.get(Content, payload.content_id):
        raise HTTPException(status_code=404, detail="Contenu source introuvable")
    claim = Claim(**payload.model_dump(), created_by=current_user.id)
    db.add(claim)
    db.commit()
    db.refresh(claim)
    return claim


@router.get("", response_model=list[ClaimOut])
def list_claims(db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    return db.scalars(select(Claim).order_by(Claim.created_at.desc())).all()


@router.get("/{claim_id}", response_model=ClaimOut)
def get_claim(claim_id: str, db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    claim = db.get(Claim, claim_id)
    if not claim:
        raise HTTPException(status_code=404, detail="Affirmation introuvable")
    return claim


@router.put("/{claim_id}", response_model=ClaimOut)
def update_claim(claim_id: str, payload: ClaimUpdate, db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    claim = db.get(Claim, claim_id)
    if not claim:
        raise HTTPException(status_code=404, detail="Affirmation introuvable")
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(claim, key, value)
    db.commit()
    db.refresh(claim)
    return claim
