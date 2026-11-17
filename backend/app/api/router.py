from fastapi import APIRouter

from app.api.endpoints import (
    ai,
    alerts,
    auth,
    claims,
    contents,
    dashboard,
    fact_checks,
    health,
    inbox,
    investigations,
    media,
    public,
    public_dashboard,
    public_fact_checks,
    publications,
    settings,
    sources,
    users,
)

# Point d'entrée unique des routes de l'API : chaque module ne déclare que ses chemins relatifs,
# le préfixe et le tag sont posés ici une seule fois.
api_router = APIRouter()

api_router.include_router(health.router, prefix="/health", tags=["Health"])
api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(users.router, prefix="/users", tags=["Users"])
api_router.include_router(sources.router, prefix="/sources", tags=["Sources"])
api_router.include_router(contents.router, prefix="/contents", tags=["Contents"])
api_router.include_router(claims.router, prefix="/claims", tags=["Claims"])
api_router.include_router(investigations.router, prefix="/investigations", tags=["Investigations"])
api_router.include_router(fact_checks.router, prefix="/fact-checks", tags=["Fact-checks"])
api_router.include_router(publications.router, prefix="/publications", tags=["Publications"])
api_router.include_router(alerts.router, prefix="/alerts", tags=["Alerts"])
api_router.include_router(ai.router, prefix="/ai", tags=["AI"])
api_router.include_router(media.router, prefix="/media", tags=["Media"])
api_router.include_router(settings.keywords_router, prefix="/keywords", tags=["Monitoring"])
api_router.include_router(settings.settings_router, prefix="/settings", tags=["Settings"])
api_router.include_router(dashboard.router, prefix="/dashboard", tags=["Dashboard"])

# Formulaires publics du portail (sans authentification).
api_router.include_router(public.router, prefix="/public", tags=["Public"])
api_router.include_router(public_fact_checks.router, prefix="/public", tags=["Public"])
api_router.include_router(public_dashboard.router, prefix="/public", tags=["Public"])
api_router.include_router(publications.public_router, prefix="/public", tags=["Public"])
api_router.include_router(media.public_router, prefix="/public", tags=["Public"])

# Boîte de réception de l'équipe.
api_router.include_router(inbox.submission_router, prefix="/inbox/submissions", tags=["Inbox"])
api_router.include_router(inbox.error_report_router, prefix="/inbox/error-reports", tags=["Inbox"])
api_router.include_router(inbox.topic_router, prefix="/inbox/topic-suggestions", tags=["Inbox"])
api_router.include_router(inbox.contact_router, prefix="/inbox/contact-messages", tags=["Inbox"])
api_router.include_router(inbox.newsletter_router, prefix="/inbox/newsletter-subscribers", tags=["Inbox"])
