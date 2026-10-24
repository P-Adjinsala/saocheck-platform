"""
Représentation des textes en vecteurs comparables.

- SentenceEncoder : modèle de phrases (par défaut une version de CamemBERT entraînée à comparer des
  phrases). Il rapproche deux formulations différentes d'une même rumeur. Requiert requirements-ai.txt.
- HashingEncoder : repli lexical (fragments de mots), sans modèle à télécharger. Il retrouve surtout
  les reprises presque mot pour mot. Il sert quand le modèle n'est pas installé, et pour les tests.

Le choix est fait une fois au premier usage ; get_encoder() renvoie toujours le même objet.
"""

import logging
import threading
from dataclasses import dataclass

import numpy as np
from scipy import sparse
from sklearn.feature_extraction.text import HashingVectorizer

from app.ai.labels import fold
from app.core.config import settings

logger = logging.getLogger(__name__)

HASHING = "hashing"


@dataclass(frozen=True)
class Thresholds:
    # Similarité minimale pour proposer un rapprochement, et seuil du « déjà vérifié ».
    related: float
    strong: float


class Encoder:
    name: str
    # Vrai si les vecteurs valent la peine d'être gardés en base (calcul coûteux).
    cacheable: bool
    thresholds: Thresholds
    # Vrai quand le modèle de phrases demandé n'a pas pu être chargé.
    degraded: bool = False
    detail: str = ""

    def encode(self, texts: list[str]):  # pragma: no cover - interface
        raise NotImplementedError


class HashingEncoder(Encoder):
    cacheable = False
    thresholds = Thresholds(related=0.35, strong=0.6)

    def __init__(self, degraded: bool = False, detail: str = "") -> None:
        self.name = HASHING
        self.degraded = degraded
        self.detail = detail
        self._vectorizer = HashingVectorizer(
            analyzer="char_wb",
            ngram_range=(3, 5),
            n_features=2**15,
            alternate_sign=False,
            norm="l2",
            preprocessor=fold,
        )

    def encode(self, texts: list[str]) -> sparse.csr_matrix:
        matrix = self._vectorizer.transform(texts)
        # Atténue le poids des fragments très répétés (équivalent d'un tf sous-linéaire).
        matrix.data = np.log1p(matrix.data)
        norms = np.sqrt(np.asarray(matrix.multiply(matrix).sum(axis=1)).ravel())
        norms[norms == 0] = 1
        return sparse.csr_matrix(sparse.diags(1 / norms) @ matrix)


class SentenceEncoder(Encoder):
    cacheable = True
    thresholds = Thresholds(related=0.6, strong=0.8)

    def __init__(self, model_name: str) -> None:
        from sentence_transformers import SentenceTransformer  # dépendance facultative

        self.name = model_name
        self._model = SentenceTransformer(model_name, device="cpu")
        self._lock = threading.Lock()

    def encode(self, texts: list[str]) -> np.ndarray:
        with self._lock:
            vectors = self._model.encode(texts, batch_size=32, normalize_embeddings=True, show_progress_bar=False)
        return np.asarray(vectors, dtype=np.float32)


_encoder: Encoder | None = None
_lock = threading.Lock()


def _load() -> Encoder:
    wanted = settings.AI_EMBEDDING_MODEL.strip()
    if not wanted or wanted == HASHING:
        return HashingEncoder()
    try:
        encoder = SentenceEncoder(wanted)
    except ImportError:
        detail = "Bibliothèques d'IA absentes : installez requirements-ai.txt pour utiliser le modèle de phrases."
    except Exception as error:  # modèle introuvable, téléchargement impossible, mémoire insuffisante…
        detail = f"Le modèle {wanted} n'a pas pu être chargé ({error.__class__.__name__})."
        logger.exception("Chargement du modèle de phrases impossible")
    else:
        logger.info("Modèle de phrases chargé : %s", wanted)
        return encoder
    logger.warning("%s Comparaison lexicale utilisée à la place.", detail)
    return HashingEncoder(degraded=True, detail=detail)


def get_encoder() -> Encoder:
    global _encoder
    if _encoder is None:
        with _lock:
            if _encoder is None:
                _encoder = _load()
    return _encoder


def thresholds() -> Thresholds:
    defaults = get_encoder().thresholds
    return Thresholds(
        related=settings.AI_MATCH_MIN if settings.AI_MATCH_MIN is not None else defaults.related,
        strong=settings.AI_MATCH_STRONG if settings.AI_MATCH_STRONG is not None else defaults.strong,
    )


def reset_encoder() -> None:
    """Oublie le modèle chargé (tests, changement de réglage)."""
    global _encoder
    with _lock:
        _encoder = None


def to_bytes(vector: np.ndarray) -> bytes:
    return np.asarray(vector, dtype=np.float32).tobytes()


def from_bytes(data: bytes) -> np.ndarray:
    return np.frombuffer(data, dtype=np.float32)
