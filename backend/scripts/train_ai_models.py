"""
Entraîne les classifieurs de l'analyse automatique à partir de la base de référence.

Trois têtes, entraînées sur les vecteurs du modèle de phrases configuré (AI_EMBEDDING_MODEL) :
- manipulation : type de manipulation (vidéo hors contexte, faux communiqué, arnaque…) ;
- thematique   : thématique officielle SaoCheck ;
- verdict      : « faux ou trompeur » / « vrai », sur un texte débarrassé des tournures au conditionnel.

Chaque tête est évaluée par validation croisée en 5 parties, sans jamais séparer deux reformulations
d'une même rumeur (elles restent dans la même partie). Le verdict n'est déclaré fiable qu'au-delà de
seuils exigeants ; sinon l'application ne le propose pas, même si l'administration l'active.

Usage (après scripts.import_reference_claims) :
    python -m scripts.train_ai_models
Résultat : AI_MODELS_DIR/classifiers.joblib, metrics.json et rapport.md (à relire avant usage).
"""

import argparse
import json
import sys
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Callable

import joblib
import numpy as np
from scipy import sparse
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, confusion_matrix, f1_score, precision_recall_fscore_support
from sklearn.model_selection import GridSearchCV, StratifiedGroupKFold, StratifiedKFold
from sqlalchemy import select

from app.ai.classifiers import FILENAME
from app.ai.encoders import get_encoder
from app.ai.labels import MANIPULATION_TYPES, THEMATIQUE_LABELS, VERDICT_GROUP_LABELS, VERDICT_GROUPS
from app.ai.text import clean, without_reformulation
from app.core.config import settings
from app.core.database import SessionLocal
from app.models.reference_claim import ReferenceClaim

# Une classe est apprise à partir de 10 exemples : en dessous, la validation croisée en 5 parties
# n'en garde qu'un ou deux par partie et le score n'a pas de sens (elle tirerait la moyenne vers le bas).
MIN_PER_CLASS = 10
FOLDS = 5
SEED = 0


class HeadSpec:
    def __init__(
        self,
        target: Callable[[ReferenceClaim], str | None],
        labels: dict[str, str],
        min_macro_f1: float,
        min_recall: float = 0.0,
        preprocess: str | None = None,
    ) -> None:
        self.target = target
        self.labels = labels
        self.min_macro_f1 = min_macro_f1
        self.min_recall = min_recall
        self.preprocess = preprocess


HEADS: dict[str, HeadSpec] = {
    "manipulation": HeadSpec(lambda item: item.manipulation_type, MANIPULATION_TYPES, min_macro_f1=0.5),
    "thematique": HeadSpec(lambda item: item.thematique, THEMATIQUE_LABELS, min_macro_f1=0.5),
    # Seuils volontairement hauts : un verdict suggéré à tort coûte plus cher qu'aucune suggestion.
    "verdict": HeadSpec(
        lambda item: VERDICT_GROUPS.get(item.verdict or ""),
        VERDICT_GROUP_LABELS,
        min_macro_f1=0.75,
        min_recall=0.6,
        preprocess="without_reformulation",
    ),
}


def _encode(texts: list[str]):
    encoder = get_encoder()
    vectors = encoder.encode(texts)
    return vectors.tocsr() if sparse.issparse(vectors) else np.asarray(vectors)


def _near_duplicate_groups(features, threshold: float) -> np.ndarray:
    """Regroupe les reformulations proches (union-find sur la similarité), pour ne pas les séparer."""
    similarity = features @ features.T
    similarity = similarity.toarray() if sparse.issparse(similarity) else np.asarray(similarity)
    parent = list(range(similarity.shape[0]))

    def find(i: int) -> int:
        while parent[i] != i:
            parent[i] = parent[parent[i]]
            i = parent[i]
        return i

    rows, cols = np.where(np.triu(similarity, k=1) >= threshold)
    for i, j in zip(rows, cols, strict=True):
        parent[find(i)] = find(j)
    return np.array([find(i) for i in range(len(parent))])


def _model(sparse_features: bool):
    classifier = LogisticRegression(max_iter=3000, class_weight="balanced")
    if sparse_features:
        # Repli lexical (vecteurs creux de grande dimension) : réglage fixe, une recherche serait trop lente.
        return classifier.set_params(C=2.0)
    return GridSearchCV(
        classifier,
        {"C": [0.25, 1.0, 4.0, 16.0]},
        scoring="f1_macro",
        cv=StratifiedKFold(3, shuffle=True, random_state=SEED),
    )


def train_head(name: str, spec: HeadSpec, items: list[ReferenceClaim], threshold: float) -> dict[str, Any] | None:
    pairs = [(item, spec.target(item)) for item in items]
    counts = Counter(label for _, label in pairs if label)
    kept = {label for label, count in counts.items() if count >= MIN_PER_CLASS}
    pairs = [(item, label) for item, label in pairs if label in kept]
    if len(kept) < 2:
        print(f"[{name}] ignoré : moins de deux classes avec {MIN_PER_CLASS} exemples.")
        return None

    texts = [clean(item.claim_text) for item, _ in pairs]
    if spec.preprocess == "without_reformulation":
        texts = [without_reformulation(text) or text for text in texts]
    y = np.array([label for _, label in pairs])
    features = _encode(texts)
    groups = _near_duplicate_groups(features, threshold)

    # Chaque classe doit couvrir au moins FOLDS groupes distincts pour que les parties restent stratifiées ;
    # sinon (reformulations très nombreuses), on revient à une validation stratifiée simple, signalée au rapport.
    grouped = all(len(set(groups[y == label])) >= FOLDS for label in kept)
    if grouped:
        splits = StratifiedGroupKFold(n_splits=FOLDS, shuffle=True, random_state=SEED).split(features, y, groups)
    else:
        print(f"[{name}] reformulations trop regroupées : validation croisée sans groupes (scores optimistes).")
        splits = StratifiedKFold(n_splits=FOLDS, shuffle=True, random_state=SEED).split(features, y)
    predicted = np.empty_like(y)
    for train, test in splits:
        model = _model(sparse.issparse(features)).fit(features[train], y[train])
        predicted[test] = model.predict(features[test])

    labels = sorted(kept)
    precision, recall, f1, support = precision_recall_fscore_support(y, predicted, labels=labels, zero_division=0)
    majority = Counter(y).most_common(1)[0][0]
    metrics = {
        "samples": len(y),
        "classes": {label: int(count) for label, count in zip(labels, support, strict=True)},
        "macro_f1": round(float(f1_score(y, predicted, average="macro")), 4),
        "accuracy": round(float(accuracy_score(y, predicted)), 4),
        # Référence : toujours prédire la classe la plus fréquente.
        "baseline_macro_f1": round(float(f1_score(y, np.full_like(y, majority), average="macro")), 4),
        "per_class": {
            label: {"precision": round(float(p), 4), "recall": round(float(r), 4), "f1": round(float(f), 4)}
            for label, p, r, f in zip(labels, precision, recall, f1, strict=True)
        },
        "confusion": {"labels": labels, "matrix": confusion_matrix(y, predicted, labels=labels).tolist()},
        "merged_near_duplicates": int(len(groups) - len(set(groups))),
        "grouped_cv": grouped,
    }
    reliable = metrics["macro_f1"] >= spec.min_macro_f1 and min(recall) >= spec.min_recall

    fitted = _model(sparse.issparse(features)).fit(features, y)
    final = getattr(fitted, "best_estimator_", fitted)
    print(
        f"[{name}] {len(y)} exemples, {len(labels)} classes — F1 macro {metrics['macro_f1']:.2f} "
        f"(référence {metrics['baseline_macro_f1']:.2f}) — {'fiable' if reliable else 'NON fiable'}"
    )
    return {
        "labels": labels,
        "model": final,
        "metrics": metrics,
        "reliable": bool(reliable),
        "thresholds": {"min_macro_f1": spec.min_macro_f1, "min_recall": spec.min_recall},
        "preprocess": spec.preprocess,
    }


def write_report(path: Path, artifact: dict[str, Any]) -> None:
    lines = [
        "# Classifieurs SaoCheck — rapport d'entraînement",
        "",
        f"- Date : {artifact['trained_at']}",
        f"- Modèle de phrases : `{artifact['encoder']}`",
        f"- Claims utilisés : {artifact['dataset_size']} (lignes « validé » de la base de référence)",
        f"- Évaluation : validation croisée en {FOLDS} parties, reformulations proches gardées ensemble",
        "",
    ]
    for name, head in artifact["heads"].items():
        spec = HEADS[name]
        metrics = head["metrics"]
        lines += [
            f"## {name}",
            "",
            f"- F1 macro : **{metrics['macro_f1']:.2f}** "
            f"(classe majoritaire seule : {metrics['baseline_macro_f1']:.2f})",
            f"- Exactitude : {metrics['accuracy']:.2f} sur {metrics['samples']} exemples",
            f"- Reformulations proches regroupées : {metrics['merged_near_duplicates']}"
            + ("" if metrics["grouped_cv"] else " (validation sans groupes : scores probablement optimistes)"),
            f"- Décision : **{'fiable' if head['reliable'] else 'non fiable'}** "
            f"(seuils : F1 macro ≥ {spec.min_macro_f1}, rappel minimal ≥ {spec.min_recall})",
            "",
            "| Classe | Exemples | Précision | Rappel | F1 |",
            "|---|---:|---:|---:|---:|",
        ]
        for label, values in metrics["per_class"].items():
            lines.append(
                f"| {spec.labels.get(label, label)} | {metrics['classes'][label]} | {values['precision']:.2f} "
                f"| {values['recall']:.2f} | {values['f1']:.2f} |"
            )
        lines.append("")
    lines += [
        "## Lecture",
        "",
        "- Une tête « non fiable » reste affichée comme indice (type, thématique) mais n'est jamais présentée",
        "  comme un résultat ; le verdict, lui, n'est pas proposé du tout tant qu'il n'est pas fiable.",
        "- Le score dépend du modèle de phrases : réentraînez après avoir changé AI_EMBEDDING_MODEL,",
        "  et après chaque enrichissement important de la base de référence.",
    ]
    path.write_text("\n".join(lines) + "\n", encoding="utf-8")


def train(output: Path, min_samples: int = 50) -> dict[str, Any] | None:
    """Entraîne les têtes sur la base de référence et écrit les fichiers ; None si la base est trop petite."""
    encoder = get_encoder()
    if encoder.degraded:
        print(f"Attention : {encoder.detail}", file=sys.stderr)
    print(f"Modèle de phrases : {encoder.name}")

    with SessionLocal() as db:
        items = list(db.scalars(select(ReferenceClaim).where(ReferenceClaim.quality == "validé")))
    if len(items) < min_samples:
        print("Base de référence trop petite : importez-la d'abord (scripts.import_reference_claims).", file=sys.stderr)
        return None

    threshold = encoder.thresholds.strong
    heads = {name: head for name, spec in HEADS.items() if (head := train_head(name, spec, items, threshold))}
    artifact = {
        "version": 1,
        "trained_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "encoder": encoder.name,
        "dataset_size": len(items),
        "heads": heads,
    }

    output.mkdir(parents=True, exist_ok=True)
    temporary = output / f"{FILENAME}.tmp"
    joblib.dump(artifact, temporary)
    temporary.replace(output / FILENAME)  # remplacement atomique : l'API ne lit jamais un fichier à moitié écrit
    summary = {key: value for key, value in artifact.items() if key != "heads"} | {
        "heads": {name: {k: v for k, v in head.items() if k != "model"} for name, head in heads.items()}
    }
    (output / "metrics.json").write_text(json.dumps(summary, indent=2, ensure_ascii=False), encoding="utf-8")
    write_report(output / "rapport.md", artifact)
    print(f"Classifieurs enregistrés dans {output} (voir rapport.md).")
    print("Pour que l'API les prenne en compte : Administration → Analyse automatique → Recharger.")
    return artifact


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--output", type=Path, default=Path(settings.AI_MODELS_DIR), help="Dossier de sortie")
    args = parser.parse_args()
    return 0 if train(args.output) is not None else 1


if __name__ == "__main__":
    sys.exit(main())
