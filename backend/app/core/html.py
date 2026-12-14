"""
HTML produit par l'éditeur du tableau de bord (fact-checks, guides, articles).

Il est nettoyé à l'enregistrement avec une liste blanche : seules les balises de mise en forme
de l'éditeur sont gardées (titres, listes, citations, séparateur, surlignage, exposant et indice,
tableaux), les liens s'ouvrent sans transmettre la page d'origine ni donner la main à la page
ouverte, et les images du corps de l'article (figure, img, figcaption) ne gardent que leur adresse
web et leur texte alternatif. Aucun style en ligne : la mise en page passe par une courte liste de
classes (alignement du texte, position et taille des images, citation mise en avant, encadrés pédagogiques
is-case / is-example / is-exercise / is-tip des cours EMI).
Vidéos et graphiques des cours et articles sont aussi du HTML simple : une figure « is-video » qui contient
un lien vers la vidéo, et une figure « is-chart chart-… » qui contient le tableau des données. Le portail
construit le lecteur et le graphique à partir de ces données ; aucun iframe ni script n'est enregistré.
Le portail peut donc afficher ce HTML tel quel.
"""

import html
import re

import nh3

ALLOWED_TAGS = {
    "p", "br", "strong", "b", "em", "i", "u", "s", "mark", "sup", "sub",
    "h2", "h3", "h4", "blockquote", "ul", "ol", "li", "a", "hr",
    "figure", "img", "figcaption",
    "table", "thead", "tbody", "tr", "th", "td",
}
ALLOWED_ATTRIBUTES = {
    "a": {"href", "title"},
    "img": {"src", "alt"},
    "p": {"class"},
    "h2": {"class"},
    "h3": {"class"},
    "h4": {"class"},
    "blockquote": {"class"},
    "figure": {"class"},
    "th": {"colspan", "rowspan"},
    "td": {"colspan", "rowspan"},
}
# Classes de mise en page produites par l'éditeur ; toute autre classe est retirée.
ALLOWED_CLASS = re.compile(
    r"^(has-text-align-(left|center|right|justify)|align-(left|right|center|wide)|size-(25|33|50|66|75|100)|is-pullquote"
    r"|is-video|is-chart|chart-(column|bar|line)|is-(case|example|exercise|tip))$"
)
SPAN = re.compile(r"^[1-9][0-9]?$")
ABSOLUTE_URL = re.compile(r"^https?://\S+$", re.IGNORECASE)
IMAGE_WITHOUT_SOURCE = re.compile(r"<img(?![^>]*\ssrc=)[^>]*>", re.IGNORECASE)


def _keep_attribute(tag: str, attribute: str, value: str) -> str | None:
    """Filtre les valeurs : images à adresse complète, classes connues, fusion de cellules raisonnable."""
    if tag == "img" and attribute == "src" and not ABSOLUTE_URL.match(value.strip()):
        return None
    if attribute == "class":
        kept = [name for name in value.split() if ALLOWED_CLASS.match(name)]
        return " ".join(kept) or None
    if attribute in ("colspan", "rowspan"):
        return value if SPAN.match(value.strip()) else None
    return value


def sanitize_html(value: str | None) -> str | None:
    if value is None:
        return None
    cleaned = nh3.clean(
        value,
        tags=ALLOWED_TAGS,
        attributes=ALLOWED_ATTRIBUTES,
        url_schemes={"http", "https", "mailto"},  # vaut aussi pour src : ni data:, ni javascript:
        link_rel="noopener noreferrer nofollow",
        attribute_filter=_keep_attribute,
    )
    cleaned = IMAGE_WITHOUT_SOURCE.sub("", cleaned).replace("<figure></figure>", "").strip()
    return cleaned if html_to_text(cleaned) else ""


def html_to_text(value: str | None) -> str:
    """Texte brut d'un HTML (résumés, données structurées, comptage de mots)."""
    if not value:
        return ""
    text = re.sub(r"<(br|hr|/p|/h[234]|/li|/blockquote|/t[hd]|/figcaption)[^>]*>", " ", value, flags=re.IGNORECASE)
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
