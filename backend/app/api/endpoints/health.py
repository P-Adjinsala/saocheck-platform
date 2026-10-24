import logging

from fastapi import APIRouter, status
from fastapi.responses import JSONResponse
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from app.api.deps import DbSession

logger = logging.getLogger(__name__)

router = APIRouter()


@router.get("")
def health() -> dict[str, str]:
    """L'API répond."""
    return {"status": "ok", "service": "saocheck-ai-api"}


@router.get("/database")
def health_database(db: DbSession):
    """La base de données répond. Le détail de l'erreur reste dans les journaux, jamais dans la réponse."""
    try:
        db.execute(text("SELECT 1"))
    except SQLAlchemyError:
        logger.exception("Base de données injoignable")
        return JSONResponse(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            content={"status": "error", "database": "unavailable"},
        )
    return {"status": "ok", "database": "connected"}
