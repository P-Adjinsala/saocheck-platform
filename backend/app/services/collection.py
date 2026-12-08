"""
Collecte intégrée de la veille : lecture des flux RSS/Atom des sources actives.

Chaque article nouveau est enregistré comme contenu de la source. Il devient un signal de la veille
(affirmation d'origine « monitoring ») seulement s'il mérite l'attention de l'équipe :
- il contient un mot-clé surveillé (réglages de la veille), ou
- l'analyse automatique le rapproche fortement d'une affirmation déjà vérifiée.
Les autres articles restent consultables comme contenus de la source et alimentent le décompte des
mots-clés, sans encombrer la liste des signaux.

Les réseaux sociaux ne sont pas lus ici directement : ils demandent des accès propres à chaque plateforme.
Une page de réseau social est lue quand un flux RSS/Atom qui reprend ses publications lui est associé
(Source.feed_url, fourni par un service de conversion comme RSS.app ou FetchRSS).
"""

import logging
import time
import unicodedata
from dataclasses import dataclass, field
from datetime import timedelta

from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from app.ai.analysis import analyze_claim_safely, find_similar
from app.core.periods import now
from app.models.claim import Claim
from app.models.content import Content
from app.models.settings import WatchKeyword
from app.models.source import Source
from app.services.content_store import store_contents
from app.services.feed_reader import FeedError, fetch, parse
from app.services.platform_settings import get_platform_settings

logger = logging.getLogger(__name__)

COLLECTABLE_PLATFORMS = {"rss"}
# Délai minimal entre deux lectures d'une même source, selon sa fréquence (petite marge pour l'horaire).
INTERVALS = {
    "realtime": timedelta(minutes=0),
    "fifteenMinutes": timedelta(minutes=14),
    "hourly": timedelta(minutes=55),
    "daily": timedelta(hours=23, minutes=50),
}
# Seuls les articles publiés depuis moins de sept jours sont repris (pas les archives du flux).
MAX_AGE = timedelta(days=7)
MAX_ITEMS_PER_SOURCE = 50
MAX_SIGNALS_PER_RUN = 25
# Temps maximal d'une collecte complète (secondes) : les sources restantes passent au tour suivant.
RUN_BUDGET = 75


@dataclass
class SourceResult:
    source_id: str
    name: str
    ok: bool
    created: int = 0
    duplicates: int = 0
    signals: int = 0
    error: str | None = None


@dataclass
class CollectionSummary:
    sources: list[SourceResult] = field(default_factory=list)
    skipped: int = 0

    @property
    def created(self) -> int:
        return sum(item.created for item in self.sources)

    @property
    def signals(self) -> int:
        return sum(item.signals for item in self.sources)


def is_collectable(source: Source) -> bool:
    if source.feed_url:
        return True
    return (source.platform or ("rss" if source.type == "rss" else "")) in COLLECTABLE_PLATFORMS


def feed_address(source: Source) -> str:
    """Adresse lue par la collecte : le flux associé à une page sociale, sinon l'adresse de la source."""
    return source.feed_url or source.url


def is_due(source: Source) -> bool:
    if source.last_checked_at is None:
        return True
    return now() - source.last_checked_at >= INTERVALS.get(source.frequency, INTERVALS["hourly"])


def _fold(value: str) -> str:
    """Minuscules, sans accents ni espaces multiples : « Fraude  Électorale » = « fraude electorale »."""
    decomposed = unicodedata.normalize("NFKD", value.casefold())
    return " ".join("".join(char for char in decomposed if not unicodedata.combining(char)).split())


def _matched_keywords(text: str, keywords: list[str]) -> list[str]:
    folded = _fold(text)
    return [term for term in keywords if _fold(term) and _fold(term) in folded]


def _strong_match(db: Session, text: str) -> dict | None:
    for item in find_similar(db, text):
        if item.get("level") == "strong" and item.get("type") != "claim":
            return item
    return None


def flag_contents(db: Session, source: Source, content_ids: list[str], budget: int) -> int:
    """Crée les signaux de la veille pour les nouveaux contenus qui le méritent. Renvoie leur nombre."""
    if not content_ids or budget <= 0:
        return 0
    keywords = list(db.scalars(select(WatchKeyword.term).where(WatchKeyword.active.is_(True))))
    ai_enabled = get_platform_settings(db).ai_enabled
    contents = db.scalars(
        select(Content).where(Content.id.in_(content_ids)).order_by(Content.published_at.desc().nulls_last())
    ).all()

    created: list[Claim] = []
    for content in contents:
        if len(created) >= budget:
            break
        matched = _matched_keywords(content.text, keywords)
        match = None
        if ai_enabled:
            try:
                match = _strong_match(db, content.text)
            except Exception:  # l'analyse ne doit jamais bloquer la collecte
                logger.exception("Rapprochement impossible pour le contenu %s", content.id)
        if not matched and match is None:
            continue
        title = content.text.split("\n", 1)[0].strip()
        claim = Claim(
            content_id=content.id,
            title=title[:300],
            claim_text=content.text,
            platform=source.platform or "rss",
            source_url=content.url,
            origin="monitoring",
            status="pending",
            risk_level="high" if match is not None else "medium",
        )
        db.add(claim)
        created.append(claim)
    db.commit()

    if ai_enabled:
        for claim in created:
            analyze_claim_safely(db, claim)
    return len(created)


def collect_source(db: Session, source: Source, signal_budget: int = MAX_SIGNALS_PER_RUN) -> SourceResult:
    """Lit le flux d'une source, enregistre les nouveaux articles et crée les signaux pertinents."""
    result = SourceResult(source_id=source.id, name=source.name, ok=False)
    if not is_collectable(source):
        result.error = "La collecte intégrée lit seulement les flux RSS ou Atom."
        return result

    try:
        address = feed_address(source)
        items = parse(fetch(address), base_url=address)
    except FeedError as error:
        result.error = str(error)
        store_contents(db, source, [], error=result.error)
        return result
    except Exception:
        logger.exception("Collecte impossible pour la source %s", source.id)
        result.error = "Erreur inattendue pendant la lecture du flux."
        store_contents(db, source, [], error=result.error)
        return result

    # La veille porte sur l'actualité : les articles anciens du flux (archives) ne sont pas repris.
    oldest = now() - MAX_AGE
    items = [item for item in items if item.published_at is None or item.published_at >= oldest]
    items = items[:MAX_ITEMS_PER_SOURCE]

    # Un même article peut apparaître deux fois dans un flux : une seule ligne par identifiant ou texte.
    seen: set[str] = set()
    rows = []
    for item in items:
        row = item.as_content()
        keys = {f"id:{row['external_id']}", f"hash:{row['content_hash']}"}
        if keys & seen:
            continue
        seen |= keys
        rows.append(row)

    created_ids, duplicates = store_contents(db, source, rows)
    result.ok, result.created, result.duplicates = True, len(created_ids), duplicates
    try:
        result.signals = flag_contents(db, source, created_ids, signal_budget)
    except Exception:
        db.rollback()
        logger.exception("Création des signaux impossible pour la source %s", source.id)
    return result


def collect_due_sources(db: Session, force: bool = False) -> CollectionSummary:
    """Collecte les sources actives lisibles (flux RSS, pages sociales avec flux) dont l'heure est venue."""
    summary = CollectionSummary()
    started = time.monotonic()
    sources = db.scalars(
        select(Source)
        .where(
            Source.active.is_(True),
            or_(Source.platform == "rss", Source.type == "rss", Source.feed_url.is_not(None)),
        )
        .order_by(Source.last_checked_at.asc().nulls_first(), Source.name)
    ).all()
    for source in sources:
        if not force and not is_due(source):
            continue
        if time.monotonic() - started > RUN_BUDGET:
            summary.skipped += 1
            continue
        budget = MAX_SIGNALS_PER_RUN - summary.signals
        summary.sources.append(collect_source(db, source, signal_budget=budget))
    return summary
