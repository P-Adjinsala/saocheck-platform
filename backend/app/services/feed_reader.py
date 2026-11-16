"""
Lecture des flux RSS 2.0, RSS 1.0 (RDF) et Atom des sources de la veille.

Sécurité, comme pour le test de connexion (source_check) :
- seules les adresses http(s) se résolvant vers des IP publiques sont lues, à chaque redirection ;
- trois redirections au plus, réponse limitée en taille et en durée ;
- le XML est lu avec defusedxml (pas d'entités externes ni d'« explosion » d'entités).
"""

import hashlib
import html
import re
import urllib.error
import urllib.request
from dataclasses import dataclass
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from urllib.parse import urljoin, urlparse
from xml.etree.ElementTree import Element

from defusedxml import ElementTree
from defusedxml.common import DefusedXmlException

from app.services.source_check import _NoRedirect, _public_addresses

TIMEOUT = 15
MAX_BYTES = 3 * 1024 * 1024
MAX_REDIRECTS = 3
MAX_TEXT = 5000
USER_AGENT = "SaoCheckBot/1.0 (veille de vérification des faits ; +https://saocheck-demo.netlify.app)"

TAG = re.compile(r"<[^>]+>")
SPACES = re.compile(r"[ \t\r\f\v]+")
BLANK_LINES = re.compile(r"\n\s*\n+")


class FeedError(Exception):
    """Flux illisible : le message est affiché dans le journal de la source."""


@dataclass
class FeedItem:
    external_id: str
    title: str
    summary: str
    url: str | None
    author: str | None
    published_at: datetime | None

    @property
    def text(self) -> str:
        body = self.summary if self.summary and not self.summary.startswith(self.title) else ""
        return f"{self.title}\n\n{body}".strip()[:MAX_TEXT] if body else self.title[:MAX_TEXT]

    def as_content(self, language: str | None = None) -> dict:
        """Champs d'un contenu (même clés pour tous les éléments : insertion groupée)."""
        text = self.text
        return {
            "external_id": self.external_id,
            "text": text,
            "url": self.url,
            "author": self.author,
            "published_at": self.published_at.isoformat() if self.published_at else None,
            "language": language,
            "content_hash": hashlib.sha256(" ".join(text.lower().split()).encode()).hexdigest(),
            "shares": None,
            "views": None,
        }


def fetch(url: str) -> bytes:
    """Télécharge le flux en suivant au plus trois redirections, chacune vérifiée."""
    opener = urllib.request.build_opener(_NoRedirect)
    for _ in range(MAX_REDIRECTS + 1):
        parsed = urlparse(url)
        if parsed.scheme not in ("http", "https") or not parsed.hostname:
            raise FeedError("Adresse du flux invalide.")
        try:
            _public_addresses(parsed.hostname)
        except (OSError, ValueError):
            raise FeedError("Adresse du flux introuvable ou non autorisée.") from None
        request = urllib.request.Request(
            url, headers={"User-Agent": USER_AGENT, "Accept": "application/rss+xml, application/atom+xml, */*"}
        )
        try:
            with opener.open(request, timeout=TIMEOUT) as response:
                body = response.read(MAX_BYTES + 1)
        except urllib.error.HTTPError as error:
            location = error.headers.get("Location") if error.code in (301, 302, 303, 307, 308) else None
            if location:
                url = urljoin(url, location)
                continue
            raise FeedError(f"Le site a répondu {error.code}.") from None
        except (urllib.error.URLError, OSError) as error:
            raise FeedError(f"Le site ne répond pas ({getattr(error, 'reason', error)}).") from None
        if len(body) > MAX_BYTES:
            raise FeedError("Flux trop volumineux.")
        return body
    raise FeedError("Trop de redirections.")


def _local(tag: str) -> str:
    return tag.rsplit("}", 1)[-1].lower() if isinstance(tag, str) else ""


def _child(element: Element, *names: str) -> Element | None:
    for child in element:
        if _local(child.tag) in names:
            return child
    return None


def _text(element: Element, *names: str) -> str:
    child = _child(element, *names)
    if child is None:
        return ""
    return "".join(child.itertext()).strip()


def plain_text(value: str) -> str:
    """HTML d'un résumé → texte brut lisible."""
    value = re.sub(r"(?i)</p>|</div>|</h[1-6]>", "\n\n", value)
    value = re.sub(r"(?i)<br\s*/?>|</li>", "\n", value)
    value = html.unescape(TAG.sub(" ", value))
    lines = [SPACES.sub(" ", line).strip() for line in value.split("\n")]
    return BLANK_LINES.sub("\n\n", "\n".join(lines)).strip()


def _date(value: str) -> datetime | None:
    value = value.strip()
    if not value:
        return None
    try:
        moment = parsedate_to_datetime(value)  # RSS : « Mon, 10 Nov 2025 09:00:00 +0100 »
    except (TypeError, ValueError, IndexError):
        try:
            moment = datetime.fromisoformat(value.replace("Z", "+00:00"))  # Atom, Dublin Core
        except ValueError:
            return None
    return moment if moment.tzinfo else moment.replace(tzinfo=timezone.utc)


def _atom_link(entry: Element) -> str | None:
    links = [child for child in entry if _local(child.tag) == "link"]
    for link in links:
        if link.get("rel", "alternate") == "alternate" and link.get("href"):
            return link.get("href")
    return links[0].get("href") if links else None


def _identifier(*candidates: str | None) -> str:
    value = next((item.strip() for item in candidates if item and item.strip()), "")
    if len(value) > 255:
        value = "sha256:" + hashlib.sha256(value.encode()).hexdigest()
    return value


def parse(data: bytes, base_url: str = "") -> list[FeedItem]:
    """Éléments du flux, dans l'ordre du flux. Les éléments sans titre ni texte sont ignorés."""
    try:
        root = ElementTree.fromstring(data)
    except (ElementTree.ParseError, DefusedXmlException, ValueError):
        raise FeedError("Le contenu reçu n'est pas un flux RSS ou Atom lisible.") from None

    kind = _local(root.tag)
    if kind == "rss":
        channel = _child(root, "channel")
        entries = [child for child in (channel if channel is not None else []) if _local(child.tag) == "item"]
    elif kind == "rdf":
        entries = [child for child in root if _local(child.tag) == "item"]
    elif kind == "feed":
        entries = [child for child in root if _local(child.tag) == "entry"]
    else:
        raise FeedError("Le contenu reçu n'est pas un flux RSS ou Atom.")

    items: list[FeedItem] = []
    for entry in entries:
        title = plain_text(_text(entry, "title"))
        if kind == "feed":
            link = _atom_link(entry)
            summary = _text(entry, "summary") or _text(entry, "content")
            author_node = _child(entry, "author")
            author = _text(author_node, "name") if author_node is not None else ""
            published = _date(_text(entry, "published") or _text(entry, "updated"))
            guid = _text(entry, "id")
        else:
            link = _text(entry, "link") or None
            summary = _text(entry, "description") or _text(entry, "encoded")
            author = _text(entry, "creator") or _text(entry, "author")
            published = _date(_text(entry, "pubdate") or _text(entry, "date"))
            guid = _text(entry, "guid")
        summary = plain_text(summary)
        if not title and not summary:
            continue
        url = urljoin(base_url, link.strip()) if link else None
        if url and urlparse(url).scheme not in ("http", "https"):
            url = None
        items.append(
            FeedItem(
                external_id=_identifier(guid, url, title),
                title=title or summary[:140],
                summary=summary,
                url=url[:1000] if url else None,
                author=author[:255] or None,
                published_at=published,
            )
        )
    return items
