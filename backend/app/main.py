import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.router import api_router
from app.core.body_limit import BodySizeLimitMiddleware
from app.core.config import settings

API_VERSION = "0.5.0"

logging.basicConfig(level=logging.DEBUG if settings.DEBUG else logging.INFO)

app = FastAPI(
    title=settings.APP_NAME,
    description="API de SaoCheck AI : veille, analyse et vérification des faits.",
    version=API_VERSION,
    debug=settings.DEBUG,
    # La documentation interactive n'est pas exposée publiquement en production.
    docs_url=None if settings.is_production else "/docs",
    redoc_url=None if settings.is_production else "/redoc",
    openapi_url=None if settings.is_production else "/openapi.json",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=False,  # l'authentification passe par l'en-tête Authorization, pas par des cookies
    allow_methods=["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)

# Taille maximale des requêtes : 1 Mo, sauf les envois de fichiers (soumissions du public, analyses de l'équipe).
app.add_middleware(
    BodySizeLimitMiddleware,
    default_limit=1024 * 1024,
    path_limits={
        f"{settings.API_V1_PREFIX}/public/submissions": (settings.MAX_UPLOAD_FILES * settings.MAX_UPLOAD_MB + 1)
        * 1024
        * 1024,
        f"{settings.API_V1_PREFIX}/investigations/analyses": (settings.MAX_ANALYSIS_MB + 1) * 1024 * 1024,
        f"{settings.API_V1_PREFIX}/media/images": (settings.MAX_UPLOAD_MB + 1) * 1024 * 1024,
    },
)

app.include_router(api_router, prefix=settings.API_V1_PREFIX)


@app.get("/", tags=["System"])
def root() -> dict[str, str]:
    return {
        "name": settings.APP_NAME,
        "version": API_VERSION,
        "status": "online",
        "api": settings.API_V1_PREFIX,
    }
