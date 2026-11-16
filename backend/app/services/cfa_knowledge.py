"""
Recherche dans la base de connaissances privée de SaoCheck sur la Sandbox IA de Code for Africa.

La base contient les fact-checks publiés et la base de référence (scripts/sandbox_ingest.py). L'atelier
d'investigation l'interroge pendant la saisie : chaque résultat est un passage d'un document, avec son
score de pertinence, le verdict et l'adresse de l'article ou de la source quand le passage les contient.

La clé d'équipe reste sur le serveur (CFA_SANDBOX_KEY) ; sans clé ou sans base, la recherche est désactivée.
Une panne de la passerelle ne bloque jamais l'atelier : la recherche renvoie alors « indisponible ».
"""

import json
import logging
import re
import time
import urllib.error
import urllib.request
from dataclasses import dataclass
from threading import Lock

from app.core.config import settings

logger = logging.getLogger(__name__)

TIMEOUT = 12
CACHE_SECONDS = 300
CACHE_SIZE = 200
EXCERPT = 420

HEADING = re.compile(r"^#\s+(.+?)\s*(?:Type\s*:|$)", re.MULTILINE)
NEXT_LABEL = r"(?:Thématique|Pays|Plateforme|Vérifié par|Date|Source|Langue|Qualité)"
VERDICT = re.compile(rf"Verdict\s*:\s*([^\n]+?)(?=\s+{NEXT_LABEL}\s*:|\n|$)")
COUNTRY = re.compile(rf"Pays\s*:\s*(.+?)(?=\s+{NEXT_LABEL}\s*:|\s+##|\n|$)")
PLATFORM = re.compile(rf"Plateforme\s*:\s*(.+?)(?=\s+{NEXT_LABEL}\s*:|\s+##|\n|$)")
ARTICLE = re.compile(r"Adresse\s*:\s*(https?://\S+)")
SOURCE = re.compile(r"Source\s*:\s*(https?://\S+)")
ARTICLE_SECTIONS = ("## En bref", "## Ce qui est affirmé", "## Contexte", "## Comment la vérification", "## Conclusion")
CLAIM = re.compile(r"Affirmation\s*:\s*([^\n]+?)(?=\s+Verdict\s*:|\n|$)")

_cache: dict[str, tuple[float, list[dict]]] = {}
_lock = Lock()


@dataclass
class KnowledgeHit:
    title: str
    excerpt: str
    score: float
    verdict: str | None
    url: str | None
    kind: str  # fact_check | reference | document


def enabled() -> bool:
    return bool(settings.CFA_SANDBOX_KEY.strip() and settings.CFA_SANDBOX_KB_ID.strip())


def _shorten(text: str, limit: int) -> str:
    text = " ".join(text.split())
    return text if len(text) <= limit else text[: limit - 1].rsplit(" ", 1)[0] + "…"


def to_hit(item: dict) -> KnowledgeHit:
    """Passage renvoyé par la passerelle → résultat lisible (titre, verdict, lien, extrait)."""
    text = " ".join(part.get("text", "") for part in item.get("content") or [] if isinstance(part, dict))
    heading = HEADING.search(text)
    claim = CLAIM.search(text)
    article = ARTICLE.search(text)
    source = SOURCE.search(text)
    verdict = VERDICT.search(text)

    article_sections = any(marker in text for marker in ARTICLE_SECTIONS)
    if article or (heading and "vérification des faits" in text) or (article_sections and not claim):
        kind = "fact_check"
    elif claim or "Base de référence" in text:
        kind = "reference"
    else:
        kind = "document"

    if kind == "fact_check" and heading:
        title = heading.group(1)
    elif kind == "fact_check":
        # Passage du milieu d'un article : son titre est dans un autre passage.
        title = "Extrait d'une vérification SaoCheck"
    elif claim:
        title = claim.group(1)
    elif heading:
        title = heading.group(1)
    else:
        title = text
    # La passerelle renvoie les passages sans retours à la ligne : on retire l'en-tête (titre et fiche
    # « Verdict : … Adresse : … ») qui précède la première section, puis les marques de titre.
    body = text
    if kind == "fact_check" and "## " in body:
        body = body[body.index("## ") :]
    body = re.sub(r"#+\s*", " ", body)
    if kind == "reference":
        # Claim de la base de référence : le titre est l'affirmation ; l'extrait donne le pays et la plateforme.
        details = [match.group(1) for match in (COUNTRY.search(text), PLATFORM.search(text)) if match]
        body = " · ".join(details)
    return KnowledgeHit(
        title=_shorten(title, 160),
        excerpt=_shorten(body, EXCERPT),
        score=round(float(item.get("score") or 0), 4),
        verdict=_shorten(verdict.group(1), 40) if verdict else None,
        url=(article or source).group(1).rstrip(").,;") if (article or source) else None,
        kind=kind,
    )


def _post(query: str, limit: int) -> list[dict]:
    body = json.dumps({"query": query, "max_num_results": limit}).encode()
    request = urllib.request.Request(
        f"{settings.CFA_SANDBOX_URL.rstrip('/')}/v1/vector_stores/{settings.CFA_SANDBOX_KB_ID.strip()}/search",
        data=body,
        method="POST",
        headers={
            "Authorization": f"Bearer {settings.CFA_SANDBOX_KEY.strip()}",
            "Content-Type": "application/json; charset=utf-8",
        },
    )
    with urllib.request.urlopen(request, timeout=TIMEOUT) as response:
        payload = json.loads(response.read().decode("utf-8"))
    return payload.get("data") or []


def search(query: str, limit: int = 5) -> list[KnowledgeHit] | None:
    """Résultats triés par pertinence ; None si la passerelle est injoignable ou refuse la demande."""
    query = " ".join(query.split())[:2000]
    key = f"{limit}:{query.lower()}"
    with _lock:
        cached = _cache.get(key)
        if cached and time.monotonic() - cached[0] < CACHE_SECONDS:
            return [KnowledgeHit(**item) for item in cached[1]]
    try:
        items = _post(query, limit)
    except urllib.error.HTTPError as error:
        logger.warning("Sandbox CfA : recherche refusée (HTTP %s)", error.code)
        return None
    except (urllib.error.URLError, OSError, ValueError) as error:
        logger.warning("Sandbox CfA : passerelle injoignable (%s)", getattr(error, "reason", error))
        return None

    hits = sorted((to_hit(item) for item in items if isinstance(item, dict)), key=lambda hit: -hit.score)
    # Plusieurs passages d'un même article : on n'en garde qu'un (le plus pertinent).
    unique: list[KnowledgeHit] = []
    seen: set[str] = set()
    for hit in hits:
        identity = hit.url or f"{hit.title}|{hit.excerpt[:80]}"
        if identity in seen:
            continue
        seen.add(identity)
        unique.append(hit)
    with _lock:
        if len(_cache) >= CACHE_SIZE:
            _cache.pop(next(iter(_cache)))
        _cache[key] = (time.monotonic(), [hit.__dict__ for hit in unique])
    return unique


def clear_cache() -> None:
    with _lock:
        _cache.clear()
