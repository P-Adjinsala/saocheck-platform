from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.router import api_router
from app.core.config import settings
app = FastAPI(
    title=settings.APP_NAME,
    description="API de SAOCheck AI - Plateforme intelligente de veille et de fact-checking",
    version="0.2.0",
    debug=settings.DEBUG,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix=settings.API_V1_PREFIX)


@app.get("/")
def root():
    return {"message": "Bienvenue sur SAOCheck AI API", "version": "0.2.0", "docs": "/docs"}
