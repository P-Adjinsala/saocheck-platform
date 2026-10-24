"""
Boîte de réception de l'équipe : consultation et suivi des messages reçus via les formulaires publics.

Les quatre types de messages partagent le même fonctionnement (liste paginée filtrable par statut,
détail, changement de statut) : les routes sont générées par une seule fabrique.
"""

from typing import Annotated, Any

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Query, status
from fastapi.responses import FileResponse
from sqlalchemy import func, select

from app.ai.analysis import analyze_in_background
from app.api.deps import AdminUser, DbSession, PageParams, require_roles
from app.models.claim import Claim
from app.models.public_inputs import (
    ContactMessage,
    ErrorReport,
    NewsletterSubscriber,
    PublicSubmission,
    SubmissionFile,
    TopicSuggestion,
)
from app.models.user import User
from app.schemas.claim import ClaimOut
from app.schemas.public_inputs import (
    ContactMessageOut,
    ErrorReportOut,
    InboxStatus,
    InboxUpdate,
    NewsletterSubscriberOut,
    Page,
    PublicSubmissionOut,
    TopicSuggestionOut,
)
from app.services.uploads import resolve_stored

# Rôles autorisés : toute l'équipe éditoriale pour le travail de vérification,
# un cercle plus restreint pour les messages de contact (souvent institutionnels).
EDITORIAL_TEAM = ("seniorFactChecker", "mediaEditor", "analyst")
CONTACT_TEAM = ("seniorFactChecker", "mediaEditor")


def get_or_404(db: DbSession, model: Any, item_id: str, label: str) -> Any:
    item = db.get(model, item_id)
    if item is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"{label} introuvable")
    return item


def build_inbox_router(model: Any, schema: Any, roles: tuple[str, ...], label: str) -> APIRouter:
    """Routes de consultation d'un type de message : GET liste, GET détail, PATCH statut."""
    router = APIRouter()
    Staff = Annotated[User, Depends(require_roles(*roles))]

    @router.get("", response_model=Page[schema])
    def list_items(
        db: DbSession,
        _: Staff,
        page: PageParams,
        status_filter: Annotated[InboxStatus | None, Query(alias="status")] = None,
    ) -> Page:
        query = select(model)
        count = select(func.count(model.id))
        if status_filter:
            query = query.where(model.status == status_filter)
            count = count.where(model.status == status_filter)
        items = db.scalars(query.order_by(model.created_at.desc()).limit(page.limit).offset(page.offset)).all()
        return Page(items=items, total=db.scalar(count) or 0)

    @router.get("/{item_id}", response_model=schema)
    def get_item(item_id: str, db: DbSession, _: Staff) -> Any:
        return get_or_404(db, model, item_id, label)

    @router.patch("/{item_id}", response_model=schema)
    def update_item(item_id: str, payload: InboxUpdate, db: DbSession, user: Staff) -> Any:
        item = get_or_404(db, model, item_id, label)
        item.status = payload.status
        item.handled_by = user.id
        db.commit()
        db.refresh(item)
        return item

    return router


contact_router = build_inbox_router(ContactMessage, ContactMessageOut, CONTACT_TEAM, "Message")
error_report_router = build_inbox_router(ErrorReport, ErrorReportOut, EDITORIAL_TEAM, "Signalement")
topic_router = build_inbox_router(TopicSuggestion, TopicSuggestionOut, EDITORIAL_TEAM, "Proposition")
submission_router = build_inbox_router(PublicSubmission, PublicSubmissionOut, EDITORIAL_TEAM, "Soumission")

EditorialStaff = Annotated[User, Depends(require_roles(*EDITORIAL_TEAM))]


@submission_router.get("/{item_id}/files/{file_id}")
def download_submission_file(item_id: str, file_id: str, db: DbSession, _: EditorialStaff) -> FileResponse:
    """Télécharge une pièce jointe (toujours en pièce jointe, jamais affichée dans le navigateur de l'API)."""
    attachment = db.get(SubmissionFile, file_id)
    if attachment is None or attachment.submission_id != item_id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Fichier introuvable")
    try:
        path = resolve_stored(attachment.storage_path)
    except FileNotFoundError:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Fichier introuvable") from None
    if not path.is_file():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Fichier introuvable")
    return FileResponse(
        path,
        media_type=attachment.content_type,
        filename=attachment.original_name,
        content_disposition_type="attachment",
        headers={"X-Content-Type-Options": "nosniff"},
    )


@submission_router.post("/{item_id}/claim", response_model=ClaimOut, status_code=status.HTTP_201_CREATED)
def convert_to_claim(item_id: str, db: DbSession, user: EditorialStaff, background: BackgroundTasks) -> Claim:
    """Transforme une soumission du public en affirmation à vérifier, et la marque comme traitée."""
    submission: PublicSubmission = get_or_404(db, PublicSubmission, item_id, "Soumission")
    if submission.claim_id:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Cette soumission a déjà été transformée")

    text = submission.claim or submission.url or "Soumission du public (voir les fichiers joints)"
    claim = Claim(
        claim_text=text,
        claim_type="public_submission",
        origin="public",
        platform=submission.platform,
        source_url=submission.url,
        submitter_email=submission.email,
        created_by=user.id,
    )
    db.add(claim)
    db.flush()
    submission.claim_id = claim.id
    submission.status = "processed"
    submission.handled_by = user.id
    db.commit()
    db.refresh(claim)
    background.add_task(analyze_in_background, claim.id)
    return claim


newsletter_router = APIRouter()


@newsletter_router.get("", response_model=Page[NewsletterSubscriberOut])
def list_subscribers(
    db: DbSession,
    _: AdminUser,
    page: PageParams,
    active: Annotated[bool | None, Query()] = True,
) -> Page:
    query = select(NewsletterSubscriber)
    count = select(func.count(NewsletterSubscriber.id))
    if active is not None:
        query = query.where(NewsletterSubscriber.active.is_(active))
        count = count.where(NewsletterSubscriber.active.is_(active))
    items = db.scalars(
        query.order_by(NewsletterSubscriber.created_at.desc()).limit(page.limit).offset(page.offset)
    ).all()
    return Page(items=items, total=db.scalar(count) or 0)
