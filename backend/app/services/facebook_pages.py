"""
Pages Facebook de médias tchadiens suivies par la veille (liste fournie par la rédaction, décembre 2026).

Elles sont enregistrées comme sources « réseaux sociaux / Facebook ». Leurs publications sont lues par la
collecte intégrée dès qu'un flux RSS qui les reprend est associé à la page (Source.feed_url, depuis la page
Sources du tableau de bord) ; un collecteur externe peut aussi les déposer avec POST /contents/batch.
Une page déjà enregistrée (même adresse) n'est pas ajoutée deux fois.
"""

from urllib.parse import parse_qs, urlparse

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.source import Source

FACEBOOK_PAGES: list[tuple[str, str]] = [
    ("Tchad Media", "https://www.facebook.com/profile.php?id=100070231575586"),
    ("Vérité +", "https://www.facebook.com/profile.php?id=61578671421022"),
    ("Tchad One", "https://www.facebook.com/TchadOne"),
    ("Sahelhantropus Média", "https://www.facebook.com/profile.php?id=61589456968299"),
    ("Manara TV", "https://www.facebook.com/mrtvtchad"),
    ("Fils de berger", "https://www.facebook.com/profile.php?id=61577229360477"),
    ("Salam Info", "https://www.facebook.com/salam.infos"),
    ("Alayam Info", "https://www.facebook.com/Alayaminfo"),
    ("Le N'Djam Post", "https://www.facebook.com/LeNdjampostfr"),
    ("Le N'Djamenois", "https://www.facebook.com/profile.php?id=61564766850514"),
    ("Le Tchado", "https://www.facebook.com/profile.php?id=61586422443971"),
    ("N'Djamena Actu", "https://www.facebook.com/NDjamenaActu"),
    ("Hamana média", "https://www.facebook.com/hamamainfos"),
    ("Nouvelles.td", "https://www.facebook.com/Nouvelles.td"),
    ("Tchad Kalam", "https://www.facebook.com/Tchad.Kalam2"),
    ("Go média", "https://www.facebook.com/profile.php?id=61569413927974"),
]


def page_identifier(url: str) -> str:
    """Identifiant de la page : numéro de profil (profile.php?id=…) ou nom de la page."""
    parsed = urlparse(url)
    if parsed.path.rstrip("/") == "/profile.php":
        return parse_qs(parsed.query).get("id", [""])[0]
    return parsed.path.strip("/").split("/")[0]


def add_facebook_pages(db: Session) -> list[Source]:
    """Enregistre les pages absentes de la veille ; renvoie les sources ajoutées."""
    known = set(db.scalars(select(Source.url).where(Source.platform == "facebook")))
    added: list[Source] = []
    for name, url in FACEBOOK_PAGES:
        if url in known:
            continue
        source = Source(
            name=name,
            type="social_media",
            platform="facebook",
            url=url,
            identifier=page_identifier(url),
            region="national",
            frequency="hourly",
            active=True,
        )
        db.add(source)
        added.append(source)
    db.commit()
    return added
