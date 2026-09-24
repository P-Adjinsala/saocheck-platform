from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.endpoints import (
auth,
claims,
contents,
dashboard,
health,
investigations,
sources,
users,
)
from app.core.config import settings

app = FastAPI(
title=settings.APP_NAME,
description=(
"API de SAOCheck AI - Plateforme intelligente "
"de veille, d'analyse et de fact-checking"
),
version="0.3.0",
debug=settings.DEBUG,
)

# ============================================================

# CORS

# ============================================================

app.add_middleware(
CORSMiddleware,
allow_origins=[
"http://localhost:5173",
"http://127.0.0.1:5173",
"http://localhost:8080",
"http://127.0.0.1:8080",
],
allow_credentials=True,
allow_methods=["*"],
allow_headers=["*"],
)

# ============================================================

# API ROUTES

# ============================================================

API_PREFIX = settings.API_V1_PREFIX

# -------------------------

# Health

# -------------------------

app.include_router(
health.router,
prefix=f"{API_PREFIX}/health",
tags=["Health"],
)

# -------------------------

# Authentication

# -------------------------

app.include_router(
auth.router,
prefix=f"{API_PREFIX}/auth",
tags=["Authentication"],
)

# -------------------------

# Users / Administration

# -------------------------

app.include_router(
users.router,
prefix=f"{API_PREFIX}/users",
tags=["Users"],
)

# -------------------------

# Sources

# -------------------------

app.include_router(
sources.router,
prefix=f"{API_PREFIX}/sources",
tags=["Sources"],
)

# -------------------------

# Claims

# -------------------------

app.include_router(
claims.router,
prefix=f"{API_PREFIX}/claims",
tags=["Claims"],
)

# -------------------------

# Investigations

# -------------------------

app.include_router(
investigations.router,
prefix=f"{API_PREFIX}/investigations",
tags=["Investigations"],
)

# -------------------------

# Contents

# -------------------------

app.include_router(
contents.router,
prefix=f"{API_PREFIX}/contents",
tags=["Contents"],
)

# -------------------------

# Dashboard

# -------------------------

app.include_router(
dashboard.router,
prefix=f"{API_PREFIX}/dashboard",
tags=["Dashboard"],
)

# ============================================================

# ROOT

# ============================================================

@app.get("/", tags=["System"])
def root():
 return {
"name": "SAOCheck AI",
"message": "Bienvenue sur SAOCheck AI API",
"version": "0.3.0",
"status": "online",
"api": API_PREFIX,
"docs": "/docs",
}
