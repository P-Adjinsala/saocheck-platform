"""
Vocabulaire éditorial de SaoCheck, identique à celui du portail (frontend : constants/editorial.ts).

Les clés sont stables : elles servent dans les URL (?verdict=faux), en base et dans les données structurées.
Les libellés affichés sont traduits côté portail ; ici, seuls les libellés français servent aux données
structurées ClaimReview d'un article en français, et les anglais pour un article en anglais.
"""

from typing import Literal

# Les 8 verdicts officiels (cahier, section 9). Aucun autre n'est autorisé.
Verdict = Literal["vrai", "faux", "trompeur", "non-prouve", "hors-contexte", "satire", "exagere", "sous-estime"]

VERDICT_LABELS: dict[str, dict[str, str]] = {
    "fr": {
        "vrai": "Vrai",
        "faux": "Faux",
        "trompeur": "Trompeur",
        "non-prouve": "Non prouvé",
        "hors-contexte": "Hors contexte",
        "satire": "Satire",
        "exagere": "Exagéré",
        "sous-estime": "Sous-estimé",
    },
    "en": {
        "vrai": "True",
        "faux": "False",
        "trompeur": "Misleading",
        "non-prouve": "Unproven",
        "hors-contexte": "Out of context",
        "satire": "Satire",
        "exagere": "Exaggerated",
        "sous-estime": "Understated",
    },
}

# Les 11 thématiques officielles (cahier, sections 10 et 31).
Thematique = Literal[
    "politique-gouvernance",
    "sante",
    "economie",
    "education",
    "securite",
    "environnement-climat",
    "societe",
    "droits-humains",
    "conflits",
    "elections",
    "genre",
]

# Langues de publication des articles (cahier, section 37).
ArticleLanguage = Literal["fr", "en"]

SourceType = Literal["primaire", "secondaire", "expert"]
CorrectionKind = Literal["correction", "mise-a-jour"]

# Circuit éditorial : brouillon → publié (→ retiré → remis en ligne), sans validation intermédiaire.
# « edition » et « chief_review » sont les étapes de l'ancien circuit, gardées pour l'historique (migration 0010).
FactCheckStatus = Literal["draft", "edition", "chief_review", "published", "unpublished"]
