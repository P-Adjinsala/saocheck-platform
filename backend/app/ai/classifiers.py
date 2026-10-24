"""
Classifieurs entraînés (briques 2 et 3), chargés depuis AI_MODELS_DIR/classifiers.joblib.

Le fichier est produit sur place par scripts/train_ai_models.py : comme tout fichier joblib, il ne doit
jamais provenir d'une source extérieure (son chargement exécute du code Python).

Chaque tête (type de manipulation, thématique, verdict) garde ses mesures de validation croisée.
Le verdict n'est proposé que si sa tête a atteint le seuil de fiabilité à l'entraînement ET que
l'administration l'a activé : sans cela, l'interface indique qu'il est désactivé.
"""

import logging
import threading
from dataclasses import dataclass
from pathlib import Path
from typing import Any

import joblib
import numpy as np

from app.ai.encoders import get_encoder
from app.ai.text import clean, without_reformulation
from app.core.config import settings

logger = logging.getLogger(__name__)

FILENAME = "classifiers.joblib"
HEADS = ("manipulation", "thematique", "verdict")


@dataclass(frozen=True)
class Prediction:
    label: str
    probability: float
    alternatives: list[tuple[str, float]]


class Classifiers:
    def __init__(self, artifact: dict[str, Any], path: Path) -> None:
        self.path = path
        self.encoder = artifact["encoder"]
        self.trained_at = artifact.get("trained_at")
        self.heads: dict[str, dict[str, Any]] = artifact["heads"]

    @property
    def compatible(self) -> bool:
        """Les classifieurs ne valent que pour le modèle de phrases avec lequel ils ont été entraînés."""
        return self.encoder == get_encoder().name

    def summary(self) -> dict[str, Any]:
        return {
            "encoder": self.encoder,
            "trained_at": self.trained_at,
            "compatible": self.compatible,
            "heads": {
                name: {
                    "labels": head["labels"],
                    "reliable": head["reliable"],
                    "macro_f1": head["metrics"]["macro_f1"],
                    "samples": head["metrics"]["samples"],
                }
                for name, head in self.heads.items()
            },
        }

    def predict(self, text: str, heads: tuple[str, ...] = HEADS) -> dict[str, Prediction]:
        if not self.compatible:
            return {}
        cleaned = clean(text)
        if not cleaned:
            return {}
        encoder = get_encoder()
        plain = encoder.encode([cleaned])
        neutral = None
        results: dict[str, Prediction] = {}
        for name in heads:
            head = self.heads.get(name)
            if head is None:
                continue
            if head.get("preprocess") == "without_reformulation":
                if neutral is None:
                    neutral = encoder.encode([without_reformulation(cleaned) or cleaned])
                features = neutral
            else:
                features = plain
            probabilities = head["model"].predict_proba(features)[0]
            order = np.argsort(-probabilities)
            classes = list(head["model"].classes_)
            ranked = [(str(classes[i]), round(float(probabilities[i]), 4)) for i in order]
            results[name] = Prediction(label=ranked[0][0], probability=ranked[0][1], alternatives=ranked[1:3])
        return results


_loaded: Classifiers | None = None
_loaded_mtime: float | None = None
_lock = threading.Lock()


def models_path() -> Path:
    return Path(settings.AI_MODELS_DIR) / FILENAME


def get_classifiers() -> Classifiers | None:
    """Classifieurs entraînés, rechargés si le fichier a été remplacé ; None s'il n'y en a pas."""
    global _loaded, _loaded_mtime
    path = models_path()
    try:
        mtime = path.stat().st_mtime
    except FileNotFoundError:
        return None
    if _loaded is not None and mtime == _loaded_mtime:
        return _loaded
    with _lock:
        if _loaded is None or mtime != _loaded_mtime:
            try:
                _loaded = Classifiers(joblib.load(path), path)
                _loaded_mtime = mtime
            except Exception:
                logger.exception("Classifieurs illisibles : %s", path)
                return None
    return _loaded


def reset_classifiers() -> None:
    global _loaded, _loaded_mtime
    with _lock:
        _loaded = None
        _loaded_mtime = None
