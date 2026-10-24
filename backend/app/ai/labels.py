"""
Référentiels de l'analyse automatique et correspondance avec le classeur consolidé.

Le classeur décrit le type d'allégation en texte libre (une centaine de formulations) ; on les ramène
à sept familles stables, assez fournies pour entraîner un classifieur. Les sujets sont ramenés aux
thématiques officielles de SaoCheck (app/core/editorial.py), et les verdicts aux clés éditoriales.
"""

import re
import unicodedata

# Types de manipulation (brique 2), dans l'ordre d'affichage.
MANIPULATION_TYPES: dict[str, str] = {
    "video_out_of_context": "Vidéo sortie de son contexte",
    "image_out_of_context": "Image sortie de son contexte",
    "manipulated_media": "Média manipulé ou généré par IA",
    "fake_document": "Faux document, communiqué ou compte",
    "scam": "Arnaque ou canular",
    "fabricated_quote": "Citation inventée ou déformée",
    "statement": "Affirmation ou chiffre",
}

# Verdicts harmonisés du classeur → verdicts éditoriaux SaoCheck.
VERDICTS: dict[str, str | None] = {
    "faux": "faux",
    "trompeur / manipule": "trompeur",
    "hors contexte": "hors-contexte",
    "non verifie": "non-prouve",
    "vrai": "vrai",
}

# Sujets du classeur → thématiques officielles.
TOPICS: dict[str, str] = {
    "politique / gouvernance": "politique-gouvernance",
    "diplomatie / relations internationales": "politique-gouvernance",
    "defense / securite": "securite",
    "economie": "economie",
    "economie / emploi": "economie",
    "infrastructures": "economie",
    "sante": "sante",
    "education": "education",
    "elections": "elections",
    "societe / culture": "societe",
    "migration / humanitaire": "societe",
    "sport": "societe",
    "medias / desinformation": "societe",
    "technologie": "societe",
    "faits divers": "societe",
    "environnement / ressources": "environnement-climat",
    "catastrophes / crises": "environnement-climat",
}

# Libellés des thématiques officielles (portail : constants/editorial.ts).
THEMATIQUE_LABELS: dict[str, str] = {
    "politique-gouvernance": "Politique et gouvernance",
    "sante": "Santé",
    "economie": "Économie",
    "education": "Éducation",
    "securite": "Sécurité",
    "environnement-climat": "Environnement et climat",
    "societe": "Société",
    "droits-humains": "Droits humains",
    "conflits": "Conflits",
    "elections": "Élections",
    "genre": "Genre",
}

# Verdict suggéré (brique 3) : deux groupes seulement, les autres verdicts étant trop rares.
VERDICT_GROUPS: dict[str, str] = {"faux": "faux_trompeur", "trompeur": "faux_trompeur", "vrai": "vrai"}
VERDICT_GROUP_LABELS: dict[str, str] = {"faux_trompeur": "Faux ou trompeur", "vrai": "Vrai"}


def fold(value: str) -> str:
    """Minuscules sans accents ni espaces superflus, pour comparer des libellés saisis à la main."""
    text = unicodedata.normalize("NFKD", value).encode("ascii", "ignore").decode()
    return " ".join(text.lower().split())


# Règles appliquées dans l'ordre : la première qui correspond l'emporte.
_TYPE_RULES: list[tuple[str, str]] = [
    (r"genere|deepfake|retouche|manipul|une de journal", "manipulated_media"),
    (r"arnaque|canular|hameconnage|offre d.emploi|faux site|fausse offre|recrutement", "scam"),
    (r"citation|propos fabriqu|declaration presidentielle|faux tweet", "fabricated_quote"),
    (
        r"faux document|communique|faux compte|usurpation|fausse annonce|fausse mesure|faux sondage",
        "fake_document",
    ),
    (r"video", "video_out_of_context"),
    (r"image|photo|legende", "image_out_of_context"),
    (
        r"fait|evenement|chiffre|statistique|affirmation|information|rumeur|confirme|nomination|mesure"
        r"|propos|attribution|idee recue|etymologie",
        "statement",
    ),
]
# Lignes qui décrivent la méthode du fact-checker plutôt qu'une allégation : non étiquetées.
_TYPE_IGNORED = re.compile(r"methodologie|auto-correction|clarification")


def manipulation_type(raw: str | None) -> str | None:
    if not raw:
        return None
    text = fold(raw)
    if _TYPE_IGNORED.search(text):
        return None
    for pattern, key in _TYPE_RULES:
        if re.search(pattern, text):
            return key
    return None


def verdict_key(label: str | None) -> str | None:
    return VERDICTS.get(fold(label)) if label else None


def thematique(topic: str | None) -> str | None:
    return TOPICS.get(fold(topic)) if topic else None
