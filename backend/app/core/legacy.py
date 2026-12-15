"""
Anciennes adresses du site WordPress de SaoCheck (www.saocheck.org).

Quand le domaine pointe vers la plateforme, un lien vers un ancien article doit mener à sa vérification :
le serveur web demande à l'API la nouvelle adresse (redirection 301) de toute adresse qu'il ne connaît pas.
Les adresses sont comparées sous une forme unique : chemin seul, décodé, en minuscules, sans « / » final.
"""

from urllib.parse import unquote, urlsplit


def normalize_legacy_path(value: str) -> str:
    """« https://www.saocheck.org/2024/05/Mon-Article/?amp=1 » → « /2024/05/mon-article »."""
    path = unquote(urlsplit(value.strip()).path).strip().lower()
    segments = [segment for segment in path.split("/") if segment]
    return "/" + "/".join(segments)


def legacy_candidates(value: str) -> list[str]:
    """Formes sous lesquelles une ancienne adresse a pu être enregistrée (avant ou après normalisation)."""
    normalized = normalize_legacy_path(value)
    forms = [value.strip(), normalized]
    if normalized != "/":
        forms.append(normalized + "/")
    return list(dict.fromkeys(forms))
