"""
Index de similarité (brique 1) : claims de référence, fact-checks publiés et signaux de la veille.

L'index est gardé en mémoire et reconstruit quand la base change (nombre de lignes ou date de dernière
modification). Avec le modèle de phrases, les vecteurs sont conservés en base (table ai_embeddings) :
seuls les textes nouveaux ou modifiés sont recalculés.
"""

import logging
import threading
from dataclasses import dataclass

import numpy as np
from scipy import sparse
from sqlalchemy import delete, func, select
from sqlalchemy.orm import Session

from app.ai.encoders import Encoder, from_bytes, get_encoder, to_bytes
from app.ai.text import clean, fingerprint
from app.models.ai_embedding import AIEmbedding
from app.models.claim import Claim
from app.models.fact_check import FactCheck
from app.models.reference_claim import ReferenceClaim

logger = logging.getLogger(__name__)

ItemKey = tuple[str, str]  # (type, identifiant)
BATCH = 64


@dataclass(frozen=True)
class Match:
    item_type: str  # reference | fact_check | claim
    item_id: str
    similarity: float


def _texts(db: Session) -> list[tuple[ItemKey, str]]:
    items: list[tuple[ItemKey, str]] = []
    for item_id, text in db.execute(select(ReferenceClaim.id, ReferenceClaim.claim_text)):
        items.append((("reference", item_id), text))
    published = select(FactCheck.id, FactCheck.title, FactCheck.claim_statement).where(FactCheck.status == "published")
    for item_id, title, statement in db.execute(published):
        items.append((("fact_check", item_id), statement or title))
    for item_id, text in db.execute(select(Claim.id, Claim.claim_text)):
        items.append((("claim", item_id), text))
    return [(key, cleaned) for key, text in items if (cleaned := clean(text or ""))]


def _signature(db: Session) -> tuple:
    """Change dès qu'une ligne indexée est ajoutée, modifiée ou supprimée."""
    parts = []
    for model, condition in (
        (ReferenceClaim, None),
        (FactCheck, FactCheck.status == "published"),
        (Claim, None),
    ):
        query = select(func.count(), func.max(model.updated_at))
        if condition is not None:
            query = query.where(condition)
        parts.append(tuple(db.execute(query).one()))
    return tuple(parts)


def _vectors(db: Session, encoder: Encoder, items: list[tuple[ItemKey, str]]):
    texts = [text for _, text in items]
    if not encoder.cacheable:
        return encoder.encode(texts) if texts else None

    stored = {
        (row.item_type, row.item_id): row
        for row in db.scalars(select(AIEmbedding).where(AIEmbedding.model == encoder.name))
    }
    vectors: list[np.ndarray | None] = []
    missing: list[int] = []
    for position, (key, text) in enumerate(items):
        row = stored.get(key)
        if row is not None and row.text_hash == fingerprint(text):
            vectors.append(from_bytes(row.vector))
        else:
            vectors.append(None)
            missing.append(position)

    # Vecteurs de lignes supprimées depuis : inutiles.
    current = {key for key, _ in items}
    for key, row in stored.items():
        if key not in current:
            db.delete(row)

    if missing:
        logger.info("Calcul de %d vecteurs avec %s", len(missing), encoder.name)
    for start in range(0, len(missing), BATCH):
        chunk = missing[start : start + BATCH]
        computed = encoder.encode([items[position][1] for position in chunk])
        for position, vector in zip(chunk, computed, strict=True):
            (item_type, item_id), text = items[position]
            vectors[position] = vector
            db.execute(
                delete(AIEmbedding).where(
                    AIEmbedding.item_type == item_type,
                    AIEmbedding.item_id == item_id,
                    AIEmbedding.model == encoder.name,
                )
            )
            db.add(
                AIEmbedding(
                    item_type=item_type,
                    item_id=item_id,
                    model=encoder.name,
                    text_hash=fingerprint(text),
                    vector=to_bytes(vector),
                )
            )
    db.commit()
    return np.vstack(vectors) if vectors else None


class SimilarityIndex:
    def __init__(self, encoder: Encoder, keys: list[ItemKey], matrix) -> None:
        self.encoder = encoder
        self.keys = keys
        self.matrix = matrix

    @property
    def size(self) -> int:
        return len(self.keys)

    def counts(self) -> dict[str, int]:
        counts = {"reference": 0, "fact_check": 0, "claim": 0}
        for item_type, _ in self.keys:
            counts[item_type] += 1
        return counts

    def search(self, text: str, limit: int, minimum: float, exclude: set[ItemKey] | None = None) -> list[Match]:
        cleaned = clean(text)
        if not cleaned or self.matrix is None:
            return []
        query = self.encoder.encode([cleaned])
        scores = self.matrix @ query.T
        scores = scores.toarray().ravel() if sparse.issparse(scores) else np.asarray(scores).ravel()
        matches: list[Match] = []
        for position in np.argsort(-scores):
            score = float(scores[position])
            if score < minimum or len(matches) >= limit:
                break
            key = self.keys[position]
            if exclude and key in exclude:
                continue
            matches.append(Match(item_type=key[0], item_id=key[1], similarity=round(min(score, 1.0), 4)))
        return matches


_index: SimilarityIndex | None = None
_signature_cache: tuple | None = None
_lock = threading.Lock()


def get_index(db: Session) -> SimilarityIndex:
    """Index à jour : reconstruit si la base a changé depuis la dernière construction."""
    global _index, _signature_cache
    encoder = get_encoder()
    signature = (encoder.name, _signature(db))
    if _index is not None and signature == _signature_cache:
        return _index
    with _lock:
        if _index is None or signature != _signature_cache:
            items = _texts(db)
            matrix = _vectors(db, encoder, items)
            _index = SimilarityIndex(encoder, [key for key, _ in items], matrix)
            _signature_cache = signature
    return _index


def reset_index() -> None:
    global _index, _signature_cache
    with _lock:
        _index = None
        _signature_cache = None
