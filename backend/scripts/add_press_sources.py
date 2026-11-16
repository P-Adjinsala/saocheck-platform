"""
Ajoute à la veille les flux RSS de la presse en ligne tchadienne, puis les lit une première fois.

Les adresses sont celles publiées par les sites (ou leur outil de publication) ; un site peut changer
la sienne : la première lecture indique tout de suite quels flux répondent. Une source déjà enregistrée
(même adresse) n'est pas ajoutée deux fois : le script peut être relancé.

Usage :
    python -m scripts.add_press_sources                 # ajoute et lit chaque flux
    python -m scripts.add_press_sources --sans-lecture  # ajoute seulement
"""

import argparse
import sys

from sqlalchemy import select

from app.core.database import SessionLocal
from app.models.source import Source
from app.services.collection import collect_source

PRESS_FEEDS = [
    ("Tchad Infos", "https://tchadinfos.com/feed/"),
    ("Alwihda Info", "https://www.alwihdainfo.com/xml/syndication.rss"),
    ("Journal du Tchad", "https://journaldutchad.com/feed/"),
    ("Zoom Tchad", "https://zoomtchad.com/feed/"),
    ("Le Pays Tchad", "https://www.lepaystchad.com/feed/"),
    ("Tchad Pages", "https://tchadpages.com/feed/"),
    ("allAfrica – Tchad", "https://fr.allafrica.com/tools/headlines/rdf/chad/headlines.rdf"),
]


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--sans-lecture", action="store_true", help="Ajouter les sources sans lire les flux")
    args = parser.parse_args()

    with SessionLocal() as db:
        added: list[Source] = []
        for name, url in PRESS_FEEDS:
            if db.scalar(select(Source.id).where(Source.url == url)):
                print(f"- {name} : déjà présente")
                continue
            source = Source(
                name=name,
                type="rss",
                platform="rss",
                url=url,
                identifier=url,
                region="national",
                frequency="hourly",
                active=True,
            )
            db.add(source)
            added.append(source)
        db.commit()
        print(f"{len(added)} source(s) ajoutée(s).")

        if args.sans_lecture:
            return 0
        print("Première lecture des flux…")
        for source in db.scalars(select(Source).where(Source.url.in_([url for _, url in PRESS_FEEDS]))).all():
            result = collect_source(db, source)
            if result.ok:
                print(f"- {source.name} : OK, {result.created} article(s), {result.signals} signal(aux)")
            else:
                print(f"- {source.name} : ERREUR, {result.error}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
