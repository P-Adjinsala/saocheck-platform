"""
Formulaires publics du portail (sans authentification).

Protections communes : champ piège anti-robot, limite d'envois par adresse IP, taille de requête limitée
(middleware), validation stricte des champs. Les réponses ne renvoient jamais les données saisies.
"""

import secrets
from datetime import datetime, timezone
from typing import Annotated

from fastapi import (
    APIRouter,
    BackgroundTasks,
    Depends,
    File,
    Form,
    HTTPException,
    UploadFile,
    status,
)
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.exc import SQLAlchemyError

from app.api.deps import DbSession
from app.core.config import settings
from app.core.rate_limit import rate_limit
from app.models.public_inputs import (
    ContactMessage,
    ErrorReport,
    NewsletterSubscriber,
    PublicSubmission,
    SubmissionFile,
    TopicSuggestion,
)
from app.schemas.public_inputs import (
    ContactCreate,
    ErrorReportCreate,
    NewsletterCreate,
    Received,
    SubmissionFields,
    TopicSuggestionCreate,
)
from app.services.notifications import notify_team
from app.services.uploads import UploadRejected, delete_stored, store_upload

router = APIRouter()

RECEIVED = Received()


def _is_bot(form: BaseModel) -> bool:
    # Un robot a rempli le champ piège : on répond comme si tout allait bien, sans rien enregistrer.
    return bool(getattr(form, "website", None))


@router.post(
    "/contact",
    response_model=Received,
    status_code=status.HTTP_202_ACCEPTED,
    dependencies=[Depends(rate_limit("contact"))],
)
def send_contact_message(payload: ContactCreate, db: DbSession, background: BackgroundTasks) -> Received:
    if _is_bot(payload):
        return RECEIVED
    message = ContactMessage(**payload.model_dump(exclude={"website"}))
    message.email = message.email.lower()
    db.add(message)
    db.commit()
    background.add_task(notify_team, "contact", message.id)
    return RECEIVED


@router.post(
    "/error-reports",
    response_model=Received,
    status_code=status.HTTP_202_ACCEPTED,
    dependencies=[Depends(rate_limit("error-report"))],
)
def report_error(payload: ErrorReportCreate, db: DbSession, background: BackgroundTasks) -> Received:
    if _is_bot(payload):
        return RECEIVED
    report = ErrorReport(
        article_url=str(payload.article_url),
        problem_type=payload.problem_type,
        explanation=payload.explanation,
        source=payload.source_url,
        name=payload.name,
        email=payload.email.lower() if payload.email else None,
    )
    db.add(report)
    db.commit()
    background.add_task(notify_team, "error_report", report.id)
    return RECEIVED


@router.post(
    "/topic-suggestions",
    response_model=Received,
    status_code=status.HTTP_202_ACCEPTED,
    dependencies=[Depends(rate_limit("topic"))],
)
def suggest_topic(payload: TopicSuggestionCreate, db: DbSession, background: BackgroundTasks) -> Received:
    if _is_bot(payload):
        return RECEIVED
    suggestion = TopicSuggestion(**payload.model_dump(exclude={"website"}))
    if suggestion.email:
        suggestion.email = suggestion.email.lower()
    db.add(suggestion)
    db.commit()
    background.add_task(notify_team, "topic", suggestion.id)
    return RECEIVED


@router.post(
    "/submissions",
    response_model=Received,
    status_code=status.HTTP_202_ACCEPTED,
    dependencies=[Depends(rate_limit("submission"))],
)
async def submit_information(
    fields: Annotated[SubmissionFields, Form()],
    db: DbSession,
    background: BackgroundTasks,
    files: Annotated[list[UploadFile], File(description="Images, PDF ou vidéos")] = [],  # noqa: B006
) -> Received:
    """Formulaire « Soumettre une information » (multipart/form-data, fichiers dans le champ `files`)."""
    if _is_bot(fields):
        return RECEIVED

    files = [upload for upload in files if upload.filename]
    if not fields.consent:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Le consentement est requis.")
    if len(files) > settings.MAX_UPLOAD_FILES:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"{settings.MAX_UPLOAD_FILES} fichiers au maximum.",
        )
    if not (fields.url or fields.claim or files):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Indiquez au moins un lien, le texte de l'affirmation, ou joignez un fichier.",
        )

    submission = PublicSubmission(
        **fields.model_dump(exclude={"website", "consent", "url"}),
        url=str(fields.url) if fields.url else None,
        consented_at=datetime.now(timezone.utc),
    )
    submission.email = submission.email.lower()
    db.add(submission)
    db.flush()  # attribue l'identifiant, utilisé pour le dossier des fichiers

    stored_paths: list[str] = []
    try:
        for upload in files:
            stored = await store_upload(upload, f"submissions/{submission.id}")
            stored_paths.append(stored.storage_path)
            db.add(SubmissionFile(submission_id=submission.id, **vars(stored)))
        db.commit()
    except UploadRejected as error:
        db.rollback()
        delete_stored(stored_paths)
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(error)) from None
    except (SQLAlchemyError, OSError):
        db.rollback()
        delete_stored(stored_paths)
        raise

    background.add_task(notify_team, "submission", submission.id)
    return RECEIVED


@router.post(
    "/newsletter",
    response_model=Received,
    status_code=status.HTTP_202_ACCEPTED,
    dependencies=[Depends(rate_limit("newsletter"))],
)
def subscribe(payload: NewsletterCreate, db: DbSession) -> Received:
    """Inscription idempotente : la réponse est la même que l'adresse soit nouvelle ou déjà inscrite."""
    if _is_bot(payload):
        return RECEIVED
    email = payload.email.lower()
    subscriber = db.scalar(select(NewsletterSubscriber).where(NewsletterSubscriber.email == email))
    if subscriber is None:
        db.add(NewsletterSubscriber(email=email, unsubscribe_token=secrets.token_urlsafe(32)))
    elif not subscriber.active:
        subscriber.active = True
        subscriber.unsubscribed_at = None
    db.commit()
    return RECEIVED


class UnsubscribeRequest(BaseModel):
    token: str = Field(min_length=16, max_length=64)


@router.post(
    "/newsletter/unsubscribe",
    response_model=Received,
    status_code=status.HTTP_202_ACCEPTED,
    dependencies=[Depends(rate_limit("newsletter"))],
)
def unsubscribe(payload: UnsubscribeRequest, db: DbSession) -> Received:
    """Désinscription par le lien personnel envoyé avec chaque lettre ; ne révèle pas si le jeton existe."""
    subscriber = db.scalar(select(NewsletterSubscriber).where(NewsletterSubscriber.unsubscribe_token == payload.token))
    if subscriber is not None and subscriber.active:
        subscriber.active = False
        subscriber.unsubscribed_at = datetime.now(timezone.utc)
        db.commit()
    return RECEIVED
