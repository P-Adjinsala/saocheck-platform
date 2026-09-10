from fastapi import APIRouter, Depends
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.core.database import get_db

router = APIRouter()


@router.get("/")
def health():
    return {
        "status": "ok",
        "service": "saocheck-ai-api",
    }


@router.get("/db")
def health_db(db: Session = Depends(get_db)):
    try:
        db.execute(text("SELECT 1"))
        return {
            "status": "ok",
            "database": "connected",
        }
    except Exception as exc:
        return {
            "status": "error",
            "database": "unavailable",
            "detail": str(exc),
        }