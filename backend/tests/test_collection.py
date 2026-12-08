"""Collecte intégrée de la veille : lecture des flux RSS/Atom, signaux, collecte planifiée."""

from datetime import datetime, timedelta, timezone
from email.utils import format_datetime

import pytest

from app.core.config import settings
from app.services import collection, feed_reader
from app.services.feed_reader import FeedError, parse
from tests.conftest import API
from tests.test_monitoring import RSS, TWITTER

RECENT = format_datetime(datetime.now(timezone.utc) - timedelta(hours=2))
OLD = format_datetime(datetime.now(timezone.utc) - timedelta(days=30))

FEED = f"""<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>Journal de test</title>
    <item>
      <title>Fraude électorale : la CENI dément les rumeurs</title>
      <link>https://example.org/ceni-dement</link>
      <guid>https://example.org/?p=1</guid>
      <pubDate>{RECENT}</pubDate>
      <dc:creator>Rédaction</dc:creator>
      <description><![CDATA[<p>La commission <strong>dément</strong> les rumeurs.</p>
<p>Deuxième paragraphe.</p>]]></description>
    </item>
    <item>
      <title>Match de football à N'Djamena</title>
      <link>https://example.org/football</link>
      <guid>https://example.org/?p=2</guid>
      <pubDate>{RECENT}</pubDate>
      <description>Résultat du match.</description>
    </item>
    <item>
      <title>Article ancien</title>
      <link>https://example.org/ancien</link>
      <guid>https://example.org/?p=3</guid>
      <pubDate>{OLD}</pubDate>
    </item>
    <item>
      <title>Match de football à N'Djamena</title>
      <link>https://example.org/football</link>
      <guid>https://example.org/?p=2</guid>
    </item>
  </channel>
</rss>""".encode()

ATOM = b"""<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>Blog</title>
  <entry>
    <title>Communiqu\xc3\xa9 officiel</title>
    <link rel="alternate" href="/billet-1"/>
    <id>tag:example.org,2025:1</id>
    <published>2025-07-19T10:00:00Z</published>
    <author><name>Minist\xc3\xa8re</name></author>
    <summary type="html">&lt;p&gt;Texte du communiqu\xc3\xa9.&lt;/p&gt;</summary>
  </entry>
</feed>"""


@pytest.fixture
def feed(monkeypatch):
    """Remplace le téléchargement : renvoie le flux choisi par le test."""
    state = {"data": FEED, "calls": 0}

    def fake_fetch(url):
        state["calls"] += 1
        if isinstance(state["data"], Exception):
            raise state["data"]
        return state["data"]

    monkeypatch.setattr(collection, "fetch", fake_fetch)
    return state


def test_rss_and_atom_feeds_are_parsed():
    items = parse(FEED)
    assert len(items) == 4
    first = items[0]
    assert first.title == "Fraude électorale : la CENI dément les rumeurs"
    assert (
        first.text
        == "Fraude électorale : la CENI dément les rumeurs\n\nLa commission dément les rumeurs.\n\nDeuxième paragraphe."
    )
    assert first.url == "https://example.org/ceni-dement"
    assert first.author == "Rédaction"
    assert first.external_id == "https://example.org/?p=1"
    assert first.published_at is not None and first.published_at.tzinfo is not None

    atom = parse(ATOM, base_url="https://example.org/feed.atom")
    assert atom[0].url == "https://example.org/billet-1"
    assert atom[0].author == "Ministère"
    assert atom[0].summary == "Texte du communiqué."
    assert atom[0].published_at == datetime(2025, 7, 19, 10, tzinfo=timezone.utc)


def test_unsafe_or_invalid_xml_is_refused():
    bomb = b'<?xml version="1.0"?><!DOCTYPE lolz [<!ENTITY lol "lol"><!ENTITY lol2 "&lol;&lol;">]><rss>&lol2;</rss>'
    with pytest.raises(FeedError):
        parse(bomb)
    with pytest.raises(FeedError):
        parse(b"<html><body>Pas un flux</body></html>")
    with pytest.raises(FeedError):
        parse(b"pas du xml")


def test_redirect_to_internal_address_is_refused(monkeypatch):
    import urllib.error

    class Redirecting:
        def open(self, request, timeout):
            raise urllib.error.HTTPError(request.full_url, 302, "Found", {"Location": "http://127.0.0.1/admin"}, None)

    def addresses(host):
        if host == "127.0.0.1":
            raise ValueError("adresse interne refusée")
        return ["93.184.216.34"]

    monkeypatch.setattr(feed_reader, "_public_addresses", addresses)
    monkeypatch.setattr(feed_reader.urllib.request, "build_opener", lambda *handlers: Redirecting())
    with pytest.raises(FeedError, match="non autorisée"):
        feed_reader.fetch("https://example.org/feed")


def test_collect_source_creates_contents_and_keyword_signals(client, admin_headers, analyst_headers, feed):
    source = client.post(f"{API}/sources", json=RSS, headers=admin_headers).json()
    client.post(f"{API}/keywords", json={"term": "Fraude electorale"}, headers=analyst_headers)

    assert client.post(f"{API}/sources/{source['id']}/collect", headers=analyst_headers).status_code == 403
    result = client.post(f"{API}/sources/{source['id']}/collect", headers=admin_headers).json()
    # L'article ancien est ignoré à la première lecture ; le doublon du flux n'est compté qu'une fois.
    assert result["ok"] is True
    assert result["created"] == 2
    assert result["signals"] == 1

    signals = client.get(f"{API}/claims", headers=analyst_headers).json()["items"]
    assert len(signals) == 1
    signal = signals[0]
    assert signal["title"] == "Fraude électorale : la CENI dément les rumeurs"
    assert signal["origin"] == "monitoring"
    assert signal["source_name"] == "Tchad Infos"
    assert signal["url"] == "https://example.org/ceni-dement"

    # Deuxième lecture : rien de nouveau, rien en double.
    again = client.post(f"{API}/sources/{source['id']}/collect", headers=admin_headers).json()
    assert (again["created"], again["duplicates"], again["signals"]) == (0, 2, 0)
    assert len(client.get(f"{API}/claims", headers=analyst_headers).json()["items"]) == 1

    stored = client.get(f"{API}/sources/{source['id']}", headers=admin_headers).json()
    assert stored["last_status"] == "ok"


def test_collect_errors_are_logged(client, admin_headers, feed):
    source = client.post(f"{API}/sources", json=RSS, headers=admin_headers).json()
    feed["data"] = FeedError("Le site a répondu 403.")
    result = client.post(f"{API}/sources/{source['id']}/collect", headers=admin_headers).json()
    assert result["ok"] is False and result["error"] == "Le site a répondu 403."
    stored = client.get(f"{API}/sources/{source['id']}", headers=admin_headers).json()
    assert stored["last_status"] == "error" and stored["last_error"] == "Le site a répondu 403."
    events = client.get(f"{API}/sources/{source['id']}/events", headers=admin_headers).json()
    assert events[0]["kind"] == "error"


def test_only_rss_sources_are_collected(client, admin_headers, feed):
    social = client.post(f"{API}/sources", json=TWITTER, headers=admin_headers).json()
    assert client.post(f"{API}/sources/{social['id']}/collect", headers=admin_headers).status_code == 422
    assert feed["calls"] == 0


def test_scheduled_collection_requires_token_and_respects_frequency(client, admin_headers, feed, monkeypatch):
    client.post(f"{API}/sources", json=RSS, headers=admin_headers)
    inactive = client.post(
        f"{API}/sources", json={**RSS, "name": "Inactive", "url": "https://example.org/b"}, headers=admin_headers
    ).json()
    client.patch(f"{API}/sources/{inactive['id']}", json={"active": False}, headers=admin_headers)

    monkeypatch.setattr(settings, "COLLECT_TOKEN", "")
    assert client.post(f"{API}/sources/collect/scheduled", headers={"X-Collect-Token": "x"}).status_code == 403

    monkeypatch.setattr(settings, "COLLECT_TOKEN", "jeton-de-test")
    assert client.post(f"{API}/sources/collect/scheduled").status_code == 403
    assert client.post(f"{API}/sources/collect/scheduled", headers={"X-Collect-Token": "mauvais"}).status_code == 403

    first = client.post(f"{API}/sources/collect/scheduled", headers={"X-Collect-Token": "jeton-de-test"}).json()
    assert [item["name"] for item in first["sources"]] == ["Tchad Infos"]
    assert first["created"] == 2

    # Source horaire lue il y a moins d'une heure : elle attend le tour suivant.
    second = client.post(f"{API}/sources/collect/scheduled", headers={"X-Collect-Token": "jeton-de-test"}).json()
    assert second["sources"] == []
    assert feed["calls"] == 1

    # La collecte manuelle de toutes les sources ne tient pas compte de la fréquence.
    forced = client.post(f"{API}/sources/collect", headers=admin_headers).json()
    assert len(forced["sources"]) == 1 and feed["calls"] == 2


FACEBOOK_PAGE = {
    "name": "Tchad One",
    "type": "social_media",
    "url": "https://www.facebook.com/TchadOne",
    "platform": "facebook",
    "identifier": "TchadOne",
    "frequency": "hourly",
}


def test_facebook_page_is_read_through_its_rss_feed(client, admin_headers, analyst_headers, feed, monkeypatch):
    urls = []
    original = collection.fetch

    def recording_fetch(url):
        urls.append(url)
        return original(url)

    monkeypatch.setattr(collection, "fetch", recording_fetch)
    page = client.post(f"{API}/sources", json=FACEBOOK_PAGE, headers=admin_headers).json()
    assert page["feed_url"] is None
    # Sans flux associé, la page attend un collecteur externe.
    assert client.post(f"{API}/sources/{page['id']}/collect", headers=admin_headers).status_code == 422

    feed_url = "https://rss.app/feeds/tchadone.xml"
    updated = client.patch(f"{API}/sources/{page['id']}", json={"feed_url": feed_url}, headers=admin_headers).json()
    assert updated["feed_url"] == feed_url

    client.post(f"{API}/keywords", json={"term": "Fraude electorale"}, headers=analyst_headers)
    result = client.post(f"{API}/sources/{page['id']}/collect", headers=admin_headers).json()
    assert result["ok"] is True and result["created"] == 2 and result["signals"] == 1
    assert urls == [feed_url]  # c'est le flux qui est lu, pas la page Facebook
    signal = client.get(f"{API}/claims", headers=analyst_headers).json()["items"][0]
    assert signal["platform"] == "facebook" and signal["source_name"] == "Tchad One"

    # La collecte de toutes les sources inclut la page ; retirer le flux la sort de la collecte.
    forced = client.post(f"{API}/sources/collect", headers=admin_headers).json()
    assert [item["name"] for item in forced["sources"]] == ["Tchad One"]
    client.patch(f"{API}/sources/{page['id']}", json={"feed_url": None}, headers=admin_headers)
    assert client.post(f"{API}/sources/{page['id']}/collect", headers=admin_headers).status_code == 422
