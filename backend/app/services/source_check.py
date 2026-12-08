"""
Test de connexion d'une source depuis le serveur.

Seuls les flux RSS et les sites web sont lus directement (HTTP(S), adresse publique, réponse limitée).
Les comptes de réseaux sociaux sont lus par les collecteurs avec leurs propres accès : le test vérifie
alors seulement la configuration.

Protection contre les requêtes vers le réseau interne : l'adresse doit se résoudre uniquement vers
des adresses IP publiques, et les redirections ne sont pas suivies.
"""

import ipaddress
import socket
import urllib.error
import urllib.request
from urllib.parse import urlparse

from app.models.source import Source
from app.schemas.source import CheckStep, SourceTestResult

TIMEOUT = 8
MAX_BYTES = 512 * 1024
READABLE_PLATFORMS = {"rss", "website"}


class _NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):  # noqa: ANN002, ANN003
        return None


def _public_addresses(host: str) -> list[str]:
    infos = socket.getaddrinfo(host, None, proto=socket.IPPROTO_TCP)
    addresses = {info[4][0] for info in infos}
    for address in addresses:
        ip = ipaddress.ip_address(address)
        if not ip.is_global:
            raise ValueError("adresse interne refusée")
    return sorted(addresses)


def check_source(source: Source) -> SourceTestResult:
    platform = source.platform or (
        "rss" if source.type == "rss" else "website" if source.type == "website" else "other"
    )
    # Page de réseau social reprise par un flux RSS : c'est ce flux qui est testé.
    address = source.feed_url or source.url
    if source.feed_url:
        platform = "rss"
    if platform not in READABLE_PLATFORMS:
        steps = [
            CheckStep(label="Adresse de la source", ok=bool(source.url)),
            CheckStep(
                label="Jeton d'accès enregistré",
                ok=source.has_credentials,
                detail=None if source.has_credentials else "facultatif",
            ),
        ]
        return SourceTestResult(
            ok=True,
            skipped=True,
            message="Configuration enregistrée. La lecture des messages sera faite par le collecteur de la plateforme.",
            steps=steps,
        )

    steps: list[CheckStep] = []
    parsed = urlparse(address)
    try:
        if parsed.scheme not in ("http", "https") or not parsed.hostname:
            raise ValueError("adresse invalide")
        _public_addresses(parsed.hostname)
        steps.append(CheckStep(label="Résolution de l'adresse", ok=True))
    except (OSError, ValueError) as error:
        steps.append(CheckStep(label="Résolution de l'adresse", ok=False, detail=str(error)))
        return SourceTestResult(ok=False, message="Adresse introuvable ou non autorisée.", steps=steps)

    opener = urllib.request.build_opener(_NoRedirect)
    request = urllib.request.Request(address, headers={"User-Agent": "SaoCheck-SourceCheck/1.0"})
    try:
        with opener.open(request, timeout=TIMEOUT) as response:
            status = response.status
            body = response.read(MAX_BYTES)
        steps.append(CheckStep(label="Accès au flux", ok=200 <= status < 300, detail=f"HTTP {status}"))
    except urllib.error.HTTPError as error:
        steps.append(CheckStep(label="Accès au flux", ok=False, detail=f"HTTP {error.code}"))
        return SourceTestResult(ok=False, message=f"Le serveur a répondu {error.code}.", steps=steps)
    except (urllib.error.URLError, OSError) as error:
        steps.append(CheckStep(label="Accès au flux", ok=False, detail=str(getattr(error, "reason", error))))
        return SourceTestResult(ok=False, message="Le serveur de la source ne répond pas.", steps=steps)

    if platform == "rss":
        head = body[:2048].lower()
        readable = b"<rss" in head or b"<feed" in head or b"<rdf" in head
        steps.append(
            CheckStep(
                label="Lecture des derniers messages", ok=readable, detail=None if readable else "pas un flux RSS/Atom"
            )
        )
        if not readable:
            return SourceTestResult(ok=False, message="L'adresse ne renvoie pas un flux RSS ou Atom.", steps=steps)
    else:
        steps.append(CheckStep(label="Lecture de la page", ok=bool(body)))
    return SourceTestResult(ok=True, message="La source répond correctement.", steps=steps)
