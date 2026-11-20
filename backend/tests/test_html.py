"""Nettoyage du HTML de l'éditeur : images du corps de l'article."""

from app.core.html import html_to_text, sanitize_html


def test_body_image_keeps_address_alt_and_caption():
    cleaned = sanitize_html(
        '<p>Texte</p><figure><img src="https://saocheck.org/api/v1/media/abc.jpg" alt="Le pont de Ngueli" '
        'width="900" style="border:1px" onerror="alert(1)"><figcaption>Photo SaoCheck</figcaption></figure>'
    )
    assert '<img src="https://saocheck.org/api/v1/media/abc.jpg" alt="Le pont de Ngueli">' in cleaned
    assert "<figcaption>Photo SaoCheck</figcaption>" in cleaned
    assert "onerror" not in cleaned and "style" not in cleaned and "width" not in cleaned


def test_body_image_rejects_unsafe_addresses():
    for src in ("javascript:alert(1)", "data:image/png;base64,AAAA", "vbscript:x"):
        cleaned = sanitize_html(f'<p>Texte</p><img src="{src}" alt="x">')
        assert src.split(":")[0] not in cleaned


def test_image_alone_is_not_text():
    assert sanitize_html('<figure><img src="https://example.org/a.jpg" alt="x"></figure>') == ""
    figure = '<figure><img src="https://example.org/a.jpg" alt="x"><figcaption>Légende</figcaption></figure>'
    assert html_to_text(f"<p>Avant</p>{figure}") == "Avant Légende"


def test_image_with_relative_address_is_removed():
    cleaned = sanitize_html('<p>Texte</p><figure><img src="x" onerror="alert(1)" alt="y"></figure>')
    assert "<img" not in cleaned and "<figure></figure>" not in cleaned


def test_wordpress_like_formatting_is_kept():
    cleaned = sanitize_html(
        '<h4 class="has-text-align-center">Titre</h4><p class="has-text-align-justify evil">Texte <mark>clé</mark> '
        'H<sub>2</sub>O m<sup>2</sup></p><hr><blockquote class="is-pullquote"><p>Citation</p></blockquote>'
        '<figure class="align-right size-50 hacker"><img src="https://example.org/a.jpg" alt="A"></figure>'
        '<table style="min-width:75px"><colgroup><col style="min-width:25px"></colgroup><tbody>'
        '<tr><th colspan="1" rowspan="1"><p>Nom</p></th><td colspan="999"><p>Valeur</p></td></tr></tbody></table>'
    )
    assert '<h4 class="has-text-align-center">Titre</h4>' in cleaned
    assert '<p class="has-text-align-justify">' in cleaned and "evil" not in cleaned
    assert "<mark>clé</mark>" in cleaned and "<sub>2</sub>" in cleaned and "<sup>2</sup>" in cleaned
    assert "<hr>" in cleaned and '<blockquote class="is-pullquote">' in cleaned
    assert '<figure class="align-right size-50">' in cleaned and "hacker" not in cleaned
    assert '<th colspan="1" rowspan="1">' in cleaned and 'colspan="999"' not in cleaned
    assert "style" not in cleaned and "colgroup" not in cleaned


def test_unknown_classes_and_styles_are_removed():
    dirty = '<p class="text-red-500" style="color:red" onclick="x()">Texte</p><div class="align-left">x</div>'
    cleaned = sanitize_html(dirty)
    assert cleaned == "<p>Texte</p>x"


def test_course_video_and_chart_are_kept_without_frames_or_scripts():
    """Vidéo (lien dans une figure) et graphique (tableau dans une figure) des cours : seules les données restent."""
    cleaned = sanitize_html(
        '<p>Leçon</p><figure class="is-video"><a href="https://www.youtube.com/watch?v=_clveDAqaYQ">Vidéo</a></figure>'
        '<iframe src="https://evil.example/x"></iframe><script>alert(1)</script>'
        '<figure class="is-chart chart-column chart-pie"><table><thead><tr><th>Année</th><th>Partages</th></tr></thead>'
        '<tbody><tr><td>2024</td><td>12</td></tr></tbody></table>'
        "<figcaption><strong>Titre</strong> Source : test</figcaption></figure>"
    )
    video = '<a href="https://www.youtube.com/watch?v=_clveDAqaYQ" rel="noopener noreferrer nofollow">Vidéo</a>'
    assert f'<figure class="is-video">{video}</figure>' in cleaned
    assert '<figure class="is-chart chart-column">' in cleaned and "chart-pie" not in cleaned
    assert "<td>12</td>" in cleaned and "<strong>Titre</strong> Source : test" in cleaned
    assert "iframe" not in cleaned and "script" not in cleaned and "alert" not in cleaned
