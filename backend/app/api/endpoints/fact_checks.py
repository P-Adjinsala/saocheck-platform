"""
Fact-checks côté équipe : rédaction, circuit éditorial, corrections des articles publiés.

Voir app/services/fact_checks.py pour les règles (droits par étape, transitions, complétude).
"""

from typing import Annotated, Any

from fastapi import APIRouter, HTTPException, Query, status
from sqlalchemy import func, or_, select

from app.api.deps import CurrentUser, DbSession, PageParams
from app.core.editorial import ArticleLanguage, FactCheckStatus, Verdict
from app.models.claim import Claim
from app.models.fact_check import FactCheck, FactCheckCorrection, FactCheckEvent
from app.models.user import User
from app.schemas.fact_check import (
    FactCheckCreate,
    FactCheckEventOut,
    FactCheckOut,
    FactCheckPage,
    FactCheckUpdate,
    TransitionAction,
)
from app.services import fact_checks as rules

router = APIRouter()

LIST_FIELDS = ("secondary_thematiques", "keywords", "process", "evidence", "sources")


def _get_or_404(db: DbSession, fact_check_id: str) -> FactCheck:
    fact_check = db.get(FactCheck, fact_check_id)
    if fact_check is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Fact-check introuvable")
    return fact_check


def _out(fact_check: FactCheck) -> FactCheckOut:
    result = FactCheckOut.model_validate(fact_check)
    result.missing_for_publication = rules.missing_for_publication(fact_check)
    return result


def _log(
    db: DbSession, fact_check: FactCheck, user: User, action: str, source: str | None, note: str | None = None
) -> None:
    db.add(
        FactCheckEvent(
            fact_check_id=fact_check.id,
            actor_id=user.id,
            action=action,
            from_status=source,
            to_status=fact_check.status,
            note=note,
        )
    )


def _content_values(payload: FactCheckCreate | FactCheckUpdate) -> dict[str, Any]:
    """Valeurs à enregistrer : URL et dates converties pour le JSON, listes vides plutôt que null."""
    values = payload.model_dump(mode="json", by_alias=False, exclude_unset=True, exclude={"change", "lang"})
    # Les parties stockées en JSON gardent les noms du portail (camelCase).
    for field in ("evidence", "sources", "original_post", "contact", "credits"):
        if field in values and values[field] is not None:
            value = getattr(payload, field)
            values[field] = (
                [item.model_dump(mode="json") for item in value]
                if isinstance(value, list)
                else value.model_dump(mode="json")
            )
    for field in LIST_FIELDS:
        if field in values and values[field] is None:
            values[field] = []
    return values


def _check_links(db: DbSession, values: dict[str, Any], lang: str, current_id: str | None = None) -> None:
    if values.get("claim_id") and db.get(Claim, values["claim_id"]) is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Affirmation introuvable")
    original_id = values.get("translation_of_id")
    if original_id:
        original = db.get(FactCheck, original_id)
        if original is None or original.id == current_id:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Article original introuvable")
        if original.lang == lang:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="Une traduction doit être dans une autre langue que l'article original",
            )
    if values.get("slug") is not None:
        taken = db.scalar(select(FactCheck.id).where(FactCheck.slug == values["slug"], FactCheck.id != current_id))
        if taken:
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Cette adresse (slug) est déjà utilisée")
    if values.get("legacy_path"):
        taken = db.scalar(
            select(FactCheck.id).where(FactCheck.legacy_path == values["legacy_path"], FactCheck.id != current_id)
        )
        if taken:
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Cette ancienne adresse est déjà associée")


@router.post("", response_model=FactCheckOut, status_code=status.HTTP_201_CREATED)
def create_fact_check(payload: FactCheckCreate, db: DbSession, user: CurrentUser) -> FactCheckOut:
    """Crée un brouillon ; l'auteur (fact-checker) est l'utilisateur connecté."""
    values = _content_values(payload)
    _check_links(db, values, payload.lang)
    values["slug"] = values.get("slug") or rules.unique_slug(db, rules.slugify(payload.title))

    fact_check = FactCheck(**values, lang=payload.lang, status="draft", author_id=user.id)
    db.add(fact_check)
    db.flush()
    _log(db, fact_check, user, "create", None)
    db.commit()
    db.refresh(fact_check)
    return _out(fact_check)


@router.get("", response_model=FactCheckPage)
def list_fact_checks(
    db: DbSession,
    user: CurrentUser,
    page: PageParams,
    status_filter: Annotated[FactCheckStatus | None, Query(alias="status")] = None,
    lang: ArticleLanguage | None = None,
    verdict: Verdict | None = None,
    mine: Annotated[bool, Query(description="Seulement mes articles")] = False,
    q: Annotated[str | None, Query(max_length=100)] = None,
) -> FactCheckPage:
    conditions = []
    if status_filter:
        conditions.append(FactCheck.status == status_filter)
    if lang:
        conditions.append(FactCheck.lang == lang)
    if verdict:
        conditions.append(FactCheck.verdict == verdict)
    if mine:
        conditions.append(FactCheck.author_id == user.id)
    if q and q.strip():
        pattern = f"%{q.strip()}%"
        conditions.append(or_(FactCheck.title.ilike(pattern), FactCheck.slug.ilike(pattern)))

    items = (
        db.scalars(
            select(FactCheck)
            .where(*conditions)
            .order_by(FactCheck.updated_at.desc())
            .limit(page.limit)
            .offset(page.offset)
        )
        .unique()
        .all()
    )
    total = db.scalar(select(func.count(FactCheck.id)).where(*conditions)) or 0
    return FactCheckPage(items=[_out(item) for item in items], total=total)


@router.get("/{fact_check_id}", response_model=FactCheckOut)
def get_fact_check(fact_check_id: str, db: DbSession, _: CurrentUser) -> FactCheckOut:
    return _out(_get_or_404(db, fact_check_id))


@router.patch("/{fact_check_id}", response_model=FactCheckOut)
def update_fact_check(fact_check_id: str, payload: FactCheckUpdate, db: DbSession, user: CurrentUser) -> FactCheckOut:
    """
    Modifie un article selon les droits de l'étape en cours.

    Sur un article publié, toute modification exige une note (`change`) : elle est enregistrée comme
    correction ou mise à jour, avec l'ancienne et la nouvelle version des champs modifiés, et affichée
    en haut de l'article. Un changement de verdict est toujours une correction.
    """
    fact_check = _get_or_404(db, fact_check_id)
    if not rules.can_edit(user, fact_check):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="Vous ne pouvez pas modifier l'article à cette étape"
        )

    values = _content_values(payload)
    _check_links(db, values, fact_check.lang, current_id=fact_check.id)

    if "slug" in values and values["slug"] != fact_check.slug and fact_check.published_at is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="L'adresse d'un article déjà publié ne change pas (les liens partagés doivent rester valides)",
        )
    if "slug" in values and values["slug"] is None:
        del values["slug"]

    is_public = fact_check.status in ("published", "unpublished")
    if is_public:
        changed = {
            field: value
            for field, value in values.items()
            if field in rules.CONTENT_FIELDS and getattr(fact_check, field) != value
        }
        if payload.change is None:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=(
                    "Un article publié ne se modifie qu'avec une note de correction "
                    "ou de mise à jour (champ « change »)"
                ),
            )
        if not changed:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Aucune modification du contenu"
            )
        if "verdict" in changed and payload.change.kind != "correction":
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="Un changement de verdict doit être publié comme une correction",
            )
        db.add(
            FactCheckCorrection(
                fact_check_id=fact_check.id,
                kind=payload.change.kind,
                reason=payload.change.reason,
                text=payload.change.text,
                previous_values={field: getattr(fact_check, field) for field in changed},
                new_values=changed,
                created_by=user.id,
            )
        )
        fact_check.content_updated_at = rules.now()

    for field, value in values.items():
        setattr(fact_check, field, value)

    if is_public:
        _log(db, fact_check, user, payload.change.kind, fact_check.status, payload.change.reason)  # type: ignore[union-attr]
    db.commit()
    db.refresh(fact_check)
    return _out(fact_check)


@router.post("/{fact_check_id}/transitions", response_model=FactCheckOut)
def change_stage(fact_check_id: str, payload: TransitionAction, db: DbSession, user: CurrentUser) -> FactCheckOut:
    """Fait avancer (ou revenir) l'article dans le circuit : submit, approve, publish, return, unpublish, republish."""
    fact_check = _get_or_404(db, fact_check_id)
    transition = rules.find_transition(user, fact_check, payload.action)
    if transition is None:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"Action « {payload.action} » impossible à l'étape « {fact_check.status} » pour votre rôle",
        )
    if transition.note_required and not (payload.note and payload.note.strip()):
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Indiquez la raison dans une note")

    if transition.target == "published":
        missing = rules.missing_for_publication(fact_check)
        if missing:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail={"message": "L'article n'est pas complet", "missing": missing},
            )
        fact_check.approver_id = user.id
        if fact_check.published_at is None:
            fact_check.published_at = rules.now()
    if payload.action == "approve":
        fact_check.editor_id = user.id

    source = fact_check.status
    fact_check.status = transition.target
    _log(db, fact_check, user, payload.action, source, payload.note)
    db.commit()
    db.refresh(fact_check)
    return _out(fact_check)


@router.get("/{fact_check_id}/events", response_model=list[FactCheckEventOut])
def list_events(fact_check_id: str, db: DbSession, _: CurrentUser):
    """Historique du circuit éditorial de l'article."""
    return _get_or_404(db, fact_check_id).events


@router.delete("/{fact_check_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_draft(fact_check_id: str, db: DbSession, user: CurrentUser) -> None:
    """Supprime un brouillon jamais publié (son auteur ou un administrateur). Un article publié ne se supprime pas."""
    fact_check = _get_or_404(db, fact_check_id)
    if fact_check.status != "draft" or fact_check.published_at is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT, detail="Seul un brouillon jamais publié peut être supprimé"
        )
    if fact_check.author_id != user.id and user.role != rules.ADMIN:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Seul l'auteur peut supprimer ce brouillon")
    db.delete(fact_check)
    db.commit()
