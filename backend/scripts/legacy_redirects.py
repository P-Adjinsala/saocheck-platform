"""
Associe les adresses de l'ancien site WordPress (www.saocheck.org) aux vérifications de la plateforme.

Une fois le domaine basculé, une ancienne adresse associée mène à sa vérification par une redirection 301
(voir app/core/legacy.py et deployment/production/nginx.conf) : les liens partagés et le référencement sont conservés.

Fichiers acceptés, à récupérer AVANT la bascule du domaine :
- l'export WordPress (Outils → Exporter → Articles), fichier .xml : adresse, titre et slug de chaque article ;
- un plan du site WordPress (wp-sitemap-posts-post-1.xml, post-sitemap.xml…) : adresses seules ;
- un fichier .csv « ancienne_adresse,slug » pour les associations faites à la main.

Rapprochement, dans l'ordre : association du CSV, même slug, même titre (sans accents ni ponctuation).
Sans --apply, rien n'est écrit : le script affiche ce qu'il ferait.

Usage :
    python -m scripts.legacy_redirects export-wordpress.xml
    python -m scripts.legacy_redirects export-wordpress.xml associations.csv --apply
    python -m scripts.legacy_redirects post-sitemap.xml --unmatched a-completer.csv
"""

import argparse
import csv
import sys
from dataclasses import dataclass
from pathlib import Path

from defusedxml import ElementTree
from sqlalchemy import select

from app.core.database import SessionLocal
from app.core.legacy import normalize_legacy_path
from app.models.fact_check import FactCheck
from app.services.fact_checks import slugify


@dataclass
class OldPage:
    path: str  # forme normalisée
    title: str = ""
    slug: str = ""  # slug fourni par le CSV, ou slug WordPress
    from_csv: bool = False


def _local(tag: str) -> str:
    return tag.rsplit("}", 1)[-1]


def _child_text(element, name: str) -> str:
    for child in element:
        if _local(child.tag) == name:
            return (child.text or "").strip()
    return ""


def read_xml(path: Path) -> list[OldPage]:
    """Export WordPress (balises <item>) ou plan du site (balises <url><loc>)."""
    root = ElementTree.parse(path).getroot()
    pages: list[OldPage] = []
    for element in root.iter():
        name = _local(element.tag)
        if name == "item":
            if _child_text(element, "post_type") not in ("", "post"):
                continue
            if _child_text(element, "status") not in ("", "publish"):
                continue
            link = _child_text(element, "link")
            if link:
                pages.append(
                    OldPage(
                        path=normalize_legacy_path(link),
                        title=_child_text(element, "title"),
                        slug=_child_text(element, "post_name"),
                    )
                )
        elif name == "url":
            loc = _child_text(element, "loc")
            if loc:
                pages.append(OldPage(path=normalize_legacy_path(loc)))
    return pages


def read_csv(path: Path) -> list[OldPage]:
    """Lignes « ancienne_adresse,slug » ; une ligne d'en-tête éventuelle est ignorée."""
    pages: list[OldPage] = []
    with path.open(encoding="utf-8-sig", newline="") as file:
        for row in csv.reader(file):
            if len(row) < 2 or not row[0].strip() or not row[1].strip():
                continue
            if row[0].strip().lower() in ("ancienne_adresse", "old_url", "url"):
                continue
            pages.append(OldPage(path=normalize_legacy_path(row[0]), slug=row[1].strip(), from_csv=True))
    return pages


def read_files(paths: list[Path]) -> list[OldPage]:
    """Toutes les anciennes pages ; une adresse vue plusieurs fois garde le CSV, puis l'entrée la plus complète."""
    found: dict[str, OldPage] = {}
    for path in paths:
        pages = read_csv(path) if path.suffix.lower() == ".csv" else read_xml(path)
        for page in pages:
            if page.path == "/":
                continue
            current = found.get(page.path)
            if current is None or page.from_csv or (not current.from_csv and page.title and not current.title):
                found[page.path] = page
    return list(found.values())


def _title_key(text: str) -> str:
    return slugify(text) if text else ""


def match(pages: list[OldPage], fact_checks: list[FactCheck]) -> tuple[dict[str, FactCheck], list[OldPage]]:
    """Ancienne adresse → vérification ; et la liste des adresses sans correspondance."""
    by_slug = {fact_check.slug: fact_check for fact_check in fact_checks}
    by_title = {_title_key(fact_check.title): fact_check for fact_check in fact_checks}
    matched: dict[str, FactCheck] = {}
    unmatched: list[OldPage] = []
    for page in pages:
        last_segment = page.path.rsplit("/", 1)[-1]
        fact_check = (
            by_slug.get(page.slug)
            or (None if page.from_csv else by_slug.get(last_segment))
            or (None if page.from_csv else by_title.get(_title_key(page.title)) if page.title else None)
        )
        if fact_check is None:
            unmatched.append(page)
        else:
            matched[page.path] = fact_check
    return matched, unmatched


def main() -> int:
    parser = argparse.ArgumentParser(description="Associe les adresses de l'ancien site aux vérifications.")
    parser.add_argument("files", nargs="+", type=Path, help="Export WordPress .xml, plan du site .xml ou .csv")
    parser.add_argument("--apply", action="store_true", help="Enregistrer les associations dans la base")
    parser.add_argument("--force", action="store_true", help="Remplacer une ancienne adresse déjà enregistrée")
    parser.add_argument("--unmatched", type=Path, help="Écrire les adresses sans correspondance dans ce CSV")
    args = parser.parse_args()

    for path in args.files:
        if not path.is_file():
            print(f"Fichier introuvable : {path}", file=sys.stderr)
            return 1
    pages = read_files(args.files)

    with SessionLocal() as db:
        fact_checks = list(db.scalars(select(FactCheck)))
        matched, unmatched = match(pages, fact_checks)
        taken = {fact_check.legacy_path: fact_check for fact_check in fact_checks if fact_check.legacy_path}

        written = kept = 0
        for old_path, fact_check in sorted(matched.items()):
            owner = taken.get(old_path)
            if owner is not None and owner.id != fact_check.id:
                print(f"  déjà associée à « {owner.slug} » : {old_path}")
                kept += 1
                continue
            if fact_check.legacy_path and fact_check.legacy_path != old_path and not args.force:
                print(f"  gardée (--force pour remplacer) : {fact_check.slug} ← {fact_check.legacy_path}")
                kept += 1
                continue
            print(f"  {old_path}  →  /verifications/{fact_check.slug}")
            if args.apply:
                fact_check.legacy_path = old_path
                taken[old_path] = fact_check
            written += 1
        if args.apply:
            db.commit()

    print(
        f"\n{len(pages)} ancienne(s) adresse(s) : {written} associée(s), {kept} gardée(s) telle(s) quelle(s), "
        f"{len(unmatched)} sans correspondance."
    )
    if not args.apply and written:
        print("Rien n'a été enregistré : relancez avec --apply.")
    if args.unmatched and unmatched:
        with args.unmatched.open("w", encoding="utf-8", newline="") as file:
            writer = csv.writer(file)
            writer.writerow(["ancienne_adresse", "slug"])
            for page in sorted(unmatched, key=lambda item: item.path):
                writer.writerow([page.path, ""])
        print(f"Adresses à compléter à la main (colonne slug) : {args.unmatched}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
