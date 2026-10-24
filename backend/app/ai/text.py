"""Préparation des textes avant analyse."""

import hashlib
import re

_URL = re.compile(r"https?://\S+|www\.\S+", re.I)
_SPACES = re.compile(r"\s+")
# Verbes au conditionnel (« montrerait », « auraient ») : tournure des fact-checkers qui reformulent une
# rumeur. Le modèle de verdict ne doit pas s'en servir, puisqu'un message réel ne l'emploie pas.
_CONDITIONAL = re.compile(r"\b\w+(?:rait|raient)\b", re.I)

MAX_CHARS = 2000


def clean(text: str) -> str:
    """Texte comparable : sans liens, espaces normalisés, longueur bornée."""
    return _SPACES.sub(" ", _URL.sub(" ", text)).strip()[:MAX_CHARS]


def without_reformulation(text: str) -> str:
    return _SPACES.sub(" ", _CONDITIONAL.sub(" ", text)).strip()


def fingerprint(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()
