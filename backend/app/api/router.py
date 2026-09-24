from fastapi import APIRouter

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


api_router = APIRouter()


api_router.include_router(
    health.router,
)

api_router.include_router(
    auth.router,
)

api_router.include_router(
    users.router,
)

api_router.include_router(
    sources.router,
)

api_router.include_router(
    claims.router,
)

api_router.include_router(
    investigations.router,
)

api_router.include_router(
    contents.router,
)

api_router.include_router(
    dashboard.router,
)