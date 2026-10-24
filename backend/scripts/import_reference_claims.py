"""
Importe la base de référence (claims déjà vérifiés) depuis le classeur consolidé Excel.

Le classeur attendu a un onglet « Base consolidée » dont une ligne d'en-tête contient « ID »,
« Allégation (claim) », « Verdict (harmonisé) »… (format de Base_de_donnee_SaoCheck.AI.xlsx).
Une ligne déjà importée (même ID) est mise à jour : l'import peut être relancé après chaque
enrichissement du classeur.

Usage :
    python -m scripts.import_reference_claims Base_de_donnee_SaoCheck.AI.xlsx
"""

import argparse
import sys
from collections import Counter
from datetime import date, datetime
from pathlib import Path

from openpyxl import load_workbook
from sqlalchemy import select

from app.ai.labels import manipulation_type, thematique, verdict_key
from app.core.database import SessionLocal
from app.models.reference_claim import ReferenceClaim

SHEET = "Base consolidée"
REQUIRED = ("ID", "Allégation (claim)", "Verdict (harmonisé)")
UNKNOWN = {"", "non précisé", "non renseigné", "nan"}


def _text(value: object) -> str | None:
    if value is None:
        return None
    text = " ".join(str(value).split())
    return None if text.lower() in UNKNOWN else text


def _date(value: object) -> date | None:
    if isinstance(value, datetime):
        return value.date()
    if isinstance(value, date):
        return value
    if isinstance(value, str):
        try:
            return date.fromisoformat(value[:10])
        except ValueError:
            return None
    return None


def read_rows(path: Path) -> list[dict[str, object]]:
    workbook = load_workbook(path, read_only=True, data_only=True)
    if SHEET not in workbook.sheetnames:
        raise SystemExit(f"Onglet « {SHEET} » introuvable dans {path.name}.")
    rows = workbook[SHEET].iter_rows(values_only=True)
    header: list[str] | None = None
    for row in rows:
        cells = [str(cell).strip() if cell is not None else "" for cell in row]
        if "ID" in cells:
            header = cells
            break
    if header is None or any(column not in header for column in REQUIRED):
        raise SystemExit(f"En-têtes attendus introuvables : {', '.join(REQUIRED)}.")
    records = []
    for row in rows:
        record = dict(zip(header, row, strict=False))
        if _text(record.get("ID")) and _text(record.get("Allégation (claim)")):
            records.append(record)
    return records


def to_values(record: dict[str, object]) -> dict[str, object]:
    dataset = _text(record.get("Base source"))
    verdict_label = _text(record.get("Verdict (harmonisé)")) or "Non précisé"
    verdict = verdict_key(verdict_label)
    is_xfact = bool(dataset and "x-fact" in dataset.lower())
    # X-Fact range « complicated / hard to categorise » sous « Hors contexte » : ce n'est pas le même sens.
    if is_xfact and verdict == "hors-contexte":
        verdict, verdict_label = None, "Difficile à classer (X-Fact)"

    kind = manipulation_type(_text(record.get("Type d'allégation")))
    if kind is None and is_xfact:
        kind = "statement"  # X-Fact : déclarations de personnalités et chiffres

    guessed = (_text(record.get("Catégorie devinée (mots-clés)")) or "").lower().startswith("oui")
    return {
        "claim_text": _text(record.get("Allégation (claim)")),
        "verdict": verdict,
        "verdict_label": verdict_label[:100],
        "manipulation_type": kind,
        # Les thèmes devinés par mots-clés ne servent pas à l'entraînement.
        "thematique": None if guessed else thematique(_text(record.get("Catégorie de sujet"))),
        "platform": _text(record.get("Plateforme")),
        "dataset": dataset,
        "country": _text(record.get("Pays principal")),
        "chad_related": (_text(record.get("Lié directement au Tchad (recalculé)")) or "").lower() == "oui",
        "url": (_text(record.get("Lien original")) or "")[:1000] or None,
        "reviewed_on": _date(record.get("Date vérification (normalisée)")),
        "quality": (_text(record.get("Statut qualité")) or "validé")[:30],
    }


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("path", type=Path, help="Classeur Excel (.xlsx)")
    args = parser.parse_args()
    if not args.path.is_file():
        print(f"Fichier introuvable : {args.path}", file=sys.stderr)
        return 1

    records = read_rows(args.path)
    created = updated = 0
    with SessionLocal() as db:
        existing = {item.external_id: item for item in db.scalars(select(ReferenceClaim))}
        for record in records:
            external_id = str(_text(record["ID"]))[:50]
            values = to_values(record)
            item = existing.get(external_id)
            if item is None:
                db.add(ReferenceClaim(external_id=external_id, **values))
                created += 1
            else:
                for field, value in values.items():
                    setattr(item, field, value)
                updated += 1
        db.commit()

        items = list(db.scalars(select(ReferenceClaim)))
    print(f"{created} claim(s) ajouté(s), {updated} mis à jour — {len(items)} dans la base de référence.")
    print("Verdicts :", dict(Counter(item.verdict or "—" for item in items)))
    print("Types    :", dict(Counter(item.manipulation_type or "—" for item in items)))
    print("Thèmes   :", dict(Counter(item.thematique or "—" for item in items)))
    print("Prochaine étape : python -m scripts.train_ai_models")
    return 0


if __name__ == "__main__":
    sys.exit(main())
