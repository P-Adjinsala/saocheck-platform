"""
Limitation du nombre d'envois des formulaires publics et des tentatives de connexion, par adresse IP.

Le compteur est gardé en mémoire : il convient à un seul processus d'API. Avec plusieurs
processus ou serveurs, il faudra le déplacer dans un stockage partagé (Redis, par exemple).
Derrière un proxy, lancer uvicorn avec --proxy-headers et --forwarded-allow-ips pour obtenir la vraie IP.
"""

import time
from collections import defaultdict, deque
from threading import Lock

from fastapi import HTTPException, Request, status

from app.core.config import settings

FORM_LIMITS = (("RATE_LIMIT_PER_MINUTE", 60), ("RATE_LIMIT_PER_HOUR", 3600))
LOGIN_LIMITS = (("LOGIN_RATE_LIMIT_PER_MINUTE", 60), ("LOGIN_RATE_LIMIT_PER_HOUR", 3600))


class RateLimiter:
    def __init__(self) -> None:
        self._hits: dict[tuple[str, str], deque[float]] = defaultdict(deque)
        self._lock = Lock()

    def hit(self, scope: str, client: str, limits: tuple[tuple[str, int], ...] = FORM_LIMITS) -> bool:
        """Enregistre un envoi ; renvoie False si une limite est dépassée (réglage, durée de la fenêtre en secondes)."""
        now = time.monotonic()
        longest = max(window for _, window in limits)
        with self._lock:
            hits = self._hits[(scope, client)]
            while hits and now - hits[0] > longest:
                hits.popleft()
            for setting, window in limits:
                if sum(1 for moment in hits if now - moment <= window) >= getattr(settings, setting):
                    return False
            hits.append(now)
            return True

    def reset(self) -> None:
        with self._lock:
            self._hits.clear()


limiter = RateLimiter()


def rate_limit(
    scope: str,
    message: str = "Trop d'envois. Réessayez dans quelques minutes.",
    limits: tuple[tuple[str, int], ...] = FORM_LIMITS,
):
    """Dépendance FastAPI : refuse avec 429 au-delà des limites configurées."""

    def dependency(request: Request) -> None:
        client = request.client.host if request.client else "unknown"
        if not limiter.hit(scope, client, limits):
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail=message,
            )

    return dependency
