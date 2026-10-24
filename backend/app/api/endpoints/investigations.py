"""
Investigations : analyse d'une affirmation par l'équipe.

POST /investigations/analyses est l'outil d'analyse de la page Investigations (texte, audio, document,
réseau de comptes) : il enregistre l'affirmation, l'investigation et le fichier analysé. Le modèle d'IA
complète ensuite l'investigation avec son analyse ; l'équipe pose le verdict.
"""

import json
from datetime import datetime, timezone
from typing import Annotated

from fastapi import APIRouter, File, Form, HTTPException, Query, UploadFile, status
from fastapi.responses import FileResponse
from pydantic import ValidationError
from sqlalchemy import Select, func, select

from app.ai.analysis import analyze_claim_safely, latest_analysis
from app.api.deps import CurrentUser, DbSession, PageParams
from app.api.endpoints.ai import to_out as analysis_out
from app.core.config import settings
from app.models.claim import Claim
from app.models.investigation import Investigation, InvestigationFile
from app.models.user import User
from app.schemas.investigation import (
    AnalysisMode,
    AnalysisParameters,
    InvestigationCreate,
    InvestigationOut,
    InvestigationPage,
    InvestigationStatus,
    InvestigationUpdate,
)
from app.services.platform_settings import get_platform_settings
from app.services.signals import short_title
from app.services.uploads import (
    AUDIO_TYPES,
    DOCUMENT_TYPES,
    UploadRejected,
    delete_stored,
    resolve_stored,
    store_upload,
)

router = APIRouter()

MAX_TEXT = 10_000
FILE_RULES = {
    "audio": (AUDIO_TYPES, "audio MP3, WAV, OGG, M4A ou WebM"),
    "ocr": (DOCUMENT_TYPES, "images JPEG, PNG, WebP ou PDF"),
}


def _get_investigation_or_404(db: DbSession, investigation_id: str) -> Investigation:
    investigation = db.get(Investigation, investigation_id)
    if investigation is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Investigation introuvable")
    return investigation


def _ensure_assignee_exists(db: DbSession, user_id: str | None) -> None:
    if user_id is not None:
        assignee = db.get(User, user_id)
        if assignee is None or not assignee.is_active:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Utilisateur assigné introuvable ou inactif"
            )


def _out(investigation: Investigation, with_analysis: bool = False) -> InvestigationOut:
    claim = investigation.claim
    analysis = latest_analysis(claim) if with_analysis else None
    return InvestigationOut(
        id=investigation.id,
        reference=investigation.reference,
        claim_id=claim.id,
        claim_reference=claim.reference,
        title=short_title(claim),
        mode=investigation.mode,
        parameters=investigation.parameters,
        assigned_to=investigation.assigned_to,
        assignee=investigation.assignee,
        status=investigation.status,
        priority=investigation.priority,
        verdict=investigation.verdict,
        decision=investigation.decision,
        files=investigation.files,
        created_at=investigation.created_at,
        closed_at=investigation.closed_at,
        analysis=analysis_out(analysis) if analysis is not None and analysis.details else None,
    )


def _analyze(db: DbSession, investigation: Investigation) -> None:
    """Analyse automatique de l'affirmation à l'ouverture de l'investigation (si activée)."""
    if get_platform_settings(db).ai_enabled:
        analyze_claim_safely(db, investigation.claim)
        db.refresh(investigation)


def _filters(query: Select, status_filter: str | None, mode: str | None, mine: bool, user: User) -> Select:
    if status_filter:
        query = query.where(Investigation.status == status_filter)
    if mode:
        query = query.where(Investigation.mode == mode)
    if mine:
        query = query.where(Investigation.assigned_to == user.id)
    return query


@router.post("", response_model=InvestigationOut, status_code=status.HTTP_201_CREATED)
def create_investigation(payload: InvestigationCreate, db: DbSession, user: CurrentUser) -> InvestigationOut:
    """Ouvre une investigation sur une affirmation existante (depuis la veille)."""
    claim = db.get(Claim, payload.claim_id)
    if claim is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Affirmation introuvable")
    _ensure_assignee_exists(db, payload.assigned_to)
    investigation = Investigation(**payload.model_dump(), created_by=user.id)
    if claim.status == "pending":
        claim.status = "in_review"
    db.add(investigation)
    db.commit()
    db.refresh(investigation)
    _analyze(db, investigation)
    return _out(investigation, with_analysis=True)


@router.post("/analyses", response_model=InvestigationOut, status_code=status.HTTP_201_CREATED)
async def launch_analysis(
    db: DbSession,
    user: CurrentUser,
    mode: Annotated[AnalysisMode, Form()],
    text: Annotated[str, Form(max_length=MAX_TEXT)] = "",
    parameters: Annotated[str, Form(max_length=20_000, description="Réglages (JSON)")] = "{}",
    file: Annotated[UploadFile | None, File()] = None,
) -> InvestigationOut:
    """Enregistre une analyse lancée depuis l'outil : affirmation + investigation + fichier éventuel."""
    try:
        settings_ = AnalysisParameters.model_validate(json.loads(parameters or "{}"))
    except (json.JSONDecodeError, ValidationError):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Réglages de l'analyse invalides"
        ) from None

    text = text.strip()
    if mode == "text" and not text:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Saisissez un texte ou un lien")
    if mode in FILE_RULES and file is None:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Ajoutez le fichier à analyser")
    if mode == "network" and not settings_.seeds:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Ajoutez au moins un compte ou une publication"
        )

    stored = None
    if mode in FILE_RULES and file is not None:
        allowed, label = FILE_RULES[mode]
        try:
            stored = await store_upload(file, "investigations", allowed, settings.MAX_ANALYSIS_MB, label)
        except UploadRejected as error:
            raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(error)) from None

    if mode == "network":
        description = text or "Cartographie : " + ", ".join(
            f"{seed.platform} {seed.value}" for seed in settings_.seeds[:5]
        )
    elif stored is not None:
        description = text or f"Fichier analysé : {stored.original_name}"
    else:
        description = text
    is_link = description.startswith(("http://", "https://")) and " " not in description

    try:
        claim = Claim(
            claim_text=description,
            source_url=description[:1000] if is_link else None,
            origin="analysis",
            status="in_review",
            created_by=user.id,
        )
        investigation = Investigation(
            claim=claim,
            mode=mode,
            parameters=settings_.model_dump(),
            created_by=user.id,
            assigned_to=user.id,
        )
        if stored is not None:
            investigation.files.append(
                InvestigationFile(
                    original_name=stored.original_name,
                    storage_path=stored.storage_path,
                    content_type=stored.content_type,
                    size=stored.size,
                )
            )
        db.add(investigation)
        db.commit()
    except Exception:
        db.rollback()
        if stored is not None:
            delete_stored([stored.storage_path])
        raise
    db.refresh(investigation)
    # Le texte (ou la description du fichier) est comparé aux vérifications existantes.
    _analyze(db, investigation)
    return _out(investigation, with_analysis=True)


@router.get("", response_model=InvestigationPage)
def list_investigations(
    db: DbSession,
    user: CurrentUser,
    page: PageParams,
    status_filter: Annotated[InvestigationStatus | None, Query(alias="status")] = None,
    mode: AnalysisMode | None = None,
    mine: bool = False,
) -> InvestigationPage:
    items = (
        db.scalars(
            _filters(select(Investigation), status_filter, mode, mine, user)
            .order_by(Investigation.created_at.desc())
            .limit(page.limit)
            .offset(page.offset)
        )
        .unique()
        .all()
    )
    total = db.scalar(_filters(select(func.count(Investigation.id)), status_filter, mode, mine, user)) or 0
    return InvestigationPage(items=[_out(item) for item in items], total=total)


@router.get("/{investigation_id}", response_model=InvestigationOut)
def get_investigation(investigation_id: str, db: DbSession, _: CurrentUser) -> InvestigationOut:
    return _out(_get_investigation_or_404(db, investigation_id), with_analysis=True)


@router.get("/{investigation_id}/files/{file_id}")
def download_file(investigation_id: str, file_id: str, db: DbSession, _: CurrentUser) -> FileResponse:
    record = db.get(InvestigationFile, file_id)
    if record is None or record.investigation_id != investigation_id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Fichier introuvable")
    try:
        path = resolve_stored(record.storage_path)
    except FileNotFoundError:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Fichier introuvable") from None
    if not path.is_file():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Fichier introuvable")
    return FileResponse(
        path,
        media_type=record.content_type,
        filename=record.original_name,
        headers={"X-Content-Type-Options": "nosniff"},
    )


@router.patch("/{investigation_id}", response_model=InvestigationOut)
def update_investigation(
    investigation_id: str, payload: InvestigationUpdate, db: DbSession, _: CurrentUser
) -> InvestigationOut:
    investigation = _get_investigation_or_404(db, investigation_id)
    values = payload.model_dump(exclude_unset=True)
    if "assigned_to" in values:
        _ensure_assignee_exists(db, values["assigned_to"])
    for field, value in values.items():
        setattr(investigation, field, value)
    # La date de clôture suit le statut : posée à la fermeture, retirée à la réouverture.
    new_status = values.get("status")
    if new_status == "closed" and investigation.closed_at is None:
        investigation.closed_at = datetime.now(timezone.utc)
    elif new_status is not None and new_status != "closed":
        investigation.closed_at = None
    # Une investigation close avec un verdict marque l'affirmation comme vérifiée.
    if new_status == "closed" and investigation.verdict:
        investigation.claim.status = "verified"
    db.commit()
    db.refresh(investigation)
    return _out(investigation, with_analysis=True)
