"""Périodes des tableaux de bord (24 h, 7 jours, 30 jours) et découpage en tranches pour les courbes."""

from datetime import datetime, timedelta, timezone
from typing import Literal

Period = Literal["24h", "7d", "30d"]

DURATIONS: dict[str, timedelta] = {"24h": timedelta(hours=24), "7d": timedelta(days=7), "30d": timedelta(days=30)}


def now() -> datetime:
    return datetime.now(timezone.utc)


def period_start(period: Period, reference: datetime | None = None) -> datetime:
    return (reference or now()) - DURATIONS[period]


def previous_window(period: Period) -> tuple[datetime, datetime]:
    """Période précédente de même durée, pour les évolutions (« +12 % par rapport à la veille »)."""
    end = period_start(period)
    return end - DURATIONS[period], end


def day_starts(days: int) -> list[datetime]:
    """Début (UTC) de chacun des `days` derniers jours, le dernier étant aujourd'hui."""
    today = now().replace(hour=0, minute=0, second=0, microsecond=0)
    return [today - timedelta(days=days - 1 - index) for index in range(days)]


def bucket_starts(period: Period, count: int = 7) -> list[datetime]:
    """`count` tranches égales couvrant la période ; la dernière se termine maintenant."""
    step = DURATIONS[period] / count
    start = period_start(period)
    return [start + step * index for index in range(count)]


def bucket_index(moment: datetime, starts: list[datetime]) -> int | None:
    if moment < starts[0]:
        return None
    for index in range(len(starts) - 1, -1, -1):
        if moment >= starts[index]:
            return index
    return None


def percent_change(current: int, previous: int) -> float | None:
    if previous == 0:
        return None
    return round((current - previous) / previous * 100, 1)
