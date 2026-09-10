from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models.claim import Claim
from app.models.investigation import Investigation
from app.models.user import User
from app.schemas.investigation import InvestigationCreate, InvestigationOut, InvestigationUpdate

router = APIRouter(prefix="/investigations", tags=["Investigations"])


@router.post("", response_model=InvestigationOut, status_code=status.HTTP_201_CREATED)
def create_investigation(payload: InvestigationCreate, db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    if not db.get(Claim, payload.claim_id):
        raise HTTPException(status_code=404, detail="Affirmation introuvable")
    if payload.assigned_to and not db.get(User, payload.assigned_to):
        raise HTTPException(status_code=404, detail="Utilisateur assigné introuvable")
    investigation = Investigation(**payload.model_dump())
    db.add(investigation)
    db.commit()
    db.refresh(investigation)
    return investigation


@router.get("", response_model=list[InvestigationOut])
def list_investigations(db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    return db.scalars(select(Investigation).order_by(Investigation.created_at.desc())).all()


@router.get("/{investigation_id}", response_model=InvestigationOut)
def get_investigation(investigation_id: str, db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    investigation = db.get(Investigation, investigation_id)
    if not investigation:
        raise HTTPException(status_code=404, detail="Investigation introuvable")
    return investigation


@router.put("/{investigation_id}", response_model=InvestigationOut)
def update_investigation(investigation_id: str, payload: InvestigationUpdate, db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    investigation = db.get(Investigation, investigation_id)
    if not investigation:
        raise HTTPException(status_code=404, detail="Investigation introuvable")
    values = payload.model_dump(exclude_unset=True)
    for key, value in values.items():
        setattr(investigation, key, value)
    if values.get("status") == "closed" and investigation.closed_at is None:
        investigation.closed_at = datetime.now(timezone.utc)
    elif values.get("status") and values["status"] != "closed":
        investigation.closed_at = None
    db.commit()
    db.refresh(investigation)
    return investigation
