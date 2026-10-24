"""
HTML produit par l'éditeur du tableau de bord (fact-checks, guides, articles).

Il est nettoyé à l'enregistrement avec une liste blanche : seules les balises de mise en forme
de l'éditeur sont gardées, les liens s'ouvrent sans transmettre la page d'origine ni donner
la main à la page ouverte. Le portail peut donc afficher ce HTML tel quel.
"""

import html
import re

import nh3

ALLOWED_TAGS = {"p", "br", "strong", "b", "em", "i", "u", "s", "h2", "h3", "blockquote", "ul", "ol", "li", "a"}
ALLOWED_ATTRIBUTES = {"a": {"href", "title"}}


def sanitize_html(value: str | None) -> str | None:
    if value is None:
        return None
    cleaned = nh3.clean(
        value,
        tags=ALLOWED_TAGS,
        attributes=ALLOWED_ATTRIBUTES,
        url_schemes={"http", "https", "mailto"},
        link_rel="noopener noreferrer nofollow",
    ).strip()
    return cleaned if html_to_text(cleaned) else ""


def html_to_text(value: str | None) -> str:
    """Texte brut d'un HTML (résumés, données structurées, comptage de mots)."""
    if not value:
        return ""
    text = re.sub(r"<(br|/p|/h[23]|/li|/blockquote)[^>]*>", " ", value, flags=re.IGNORECASE)
    text = re.sub(r"<[^>]+>", "", text)
    return re.sub(r"\s+", " ", html.unescape(text)).strip()


def text_to_html(value: str | None) -> str | None:
    """Texte brut (articles repris de l'ancien site) → paragraphes HTML ; le HTML existant est seulement nettoyé."""
    if value is None:
        return None
    if value.lstrip().startswith("<"):
        return sanitize_html(value)
    paragraphs = [part.strip() for part in value.replace("\r\n", "\n").split("\n\n") if part.strip()]
    return "".join(f"<p>{html.escape(part).replace(chr(10), '<br>')}</p>" for part in paragraphs)
