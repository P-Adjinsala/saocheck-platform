"""
Construit app/data/emi_parcours.json à partir des sources Markdown de app/data/emi_parcours/*.md.

Les cours EMI au format « parcours de formation » sont rédigés en Markdown, plus simple à relire
et à corriger que du HTML. Ce script les convertit dans le HTML de l'éditeur ; la migration 0011
les enregistre ensuite dans la base. Il ne sert qu'aux développeurs (le JSON est versionné) :

    pip install markdown
    python scripts/build_emi_parcours.py

Conventions des fichiers :
- en-tête entre deux lignes « --- » : slug, title, summary, domain, level, duration, modality,
  audience, competence, order ;
- sections de premier niveau : « # Présentation », « # Objectifs » (liste), « # Module : Titre | durée »,
  « # Quiz », « # Évaluation pratique », « # Conclusion », « # Guide du formateur » ;
- dans un module : texte d'introduction, puis une leçon par titre « ## », et une ligne
  « !retenir Texte » pour l'encadré « À retenir » du module ;
- encadrés : « :::case Titre » … « ::: » (aussi example, exercise, tip) ;
- photo : « {{photo:nom|texte alternatif|légende}} » (photos de app/data/emi_photos) ;
- vidéo : « {{video:adresse|légende}} » ;
- quiz : « 1. Question », puis « - [ ] proposition » / « - [x] bonne réponse », puis « > explication ».
"""

import json
import re
import sys
from pathlib import Path

import markdown

DATA = Path(__file__).resolve().parent.parent / "app" / "data"
SOURCES = DATA / "emi_parcours"
CALLOUT = re.compile(r"^:::(case|example|exercise|tip)\s*(.*?)\n(.*?)^:::\s*$", re.M | re.S)
PHOTO = re.compile(r"\{\{photo:([\w-]+)\|([^|}]*)\|([^}]*)\}\}")
VIDEO = re.compile(r"\{\{video:(https?://[^|}]+)\|([^}]*)\}\}")


def to_html(text: str) -> str:
    """Markdown → HTML de l'éditeur (titres, listes, tableaux, encadrés, photos, vidéos)."""

    def callout(match: re.Match) -> str:
        kind, title, inner = match.group(1), match.group(2).strip(), match.group(3)
        head = f"<h4>{title}</h4>" if title else ""
        return f'\n\n<blockquote class="is-{kind}">{head}{to_html(inner)}</blockquote>\n\n'

    text = CALLOUT.sub(callout, text)
    text = PHOTO.sub(
        lambda m: (
            f'\n\n<figure class="align-center size-100">'
            f'<img src="{{{{media:{m.group(1)}}}}}" alt="{m.group(2).strip()}">'
            f"<figcaption>{m.group(3).strip()}</figcaption></figure>\n\n"
        ),
        text,
    )
    text = VIDEO.sub(
        lambda m: f'\n\n<figure class="is-video"><a href="{m.group(1)}">{m.group(2).strip()}</a></figure>\n\n', text
    )
    html = markdown.markdown(text.strip(), extensions=["tables", "sane_lists"], output_format="html")
    # La table de l'éditeur n'a pas d'attributs d'alignement.
    html = re.sub(r'\s(?:style|align)="[^"]*"', "", html)
    return html.replace("\n", "")


def split(text: str, level: str) -> list[tuple[str, str]]:
    """Découpe un texte selon ses titres « # » ou « ## » : [(titre, contenu)], le premier titre pouvant être vide."""
    parts: list[tuple[str, str]] = []
    title, lines = "", []
    for line in text.splitlines():
        if line.startswith(level + " ") and not line.startswith(level + "#"):
            if title or "".join(lines).strip():
                parts.append((title, "\n".join(lines)))
            title, lines = line[len(level) + 1 :].strip(), []
        else:
            lines.append(line)
    parts.append((title, "\n".join(lines)))
    return parts


def parse_quiz(text: str, slug: str) -> list[dict]:
    questions: list[dict] = []
    for line in text.splitlines():
        line = line.rstrip()
        if not line.strip():
            continue
        if re.match(r"^\d+\.\s", line):
            questions.append(
                {"question": re.sub(r"^\d+\.\s+", "", line), "options": [], "answer": -1, "explanation": ""}
            )
        elif m := re.match(r"^\s*-\s\[( |x)\]\s+(.*)$", line):
            q = questions[-1]
            if m.group(1) == "x":
                q["answer"] = len(q["options"])
            q["options"].append(m.group(2).strip())
        elif line.lstrip().startswith(">"):
            q = questions[-1]
            q["explanation"] = (q["explanation"] + " " + line.lstrip()[1:].strip()).strip()
        else:
            raise SystemExit(f"{slug} : ligne de quiz non comprise : {line!r}")
    for q in questions:
        if q["answer"] < 0 or len(q["options"]) < 2:
            raise SystemExit(
                f"{slug} : question sans bonne réponse ou avec moins de deux propositions : {q['question']}"
            )
    return questions


def build(path: Path) -> dict:
    raw = path.read_text(encoding="utf-8")
    head, body = re.match(r"^---\n(.*?)\n---\n(.*)$", raw, re.S).groups()
    meta = dict(line.split(":", 1) for line in head.splitlines() if line.strip())
    meta = {key.strip(): value.strip() for key, value in meta.items()}
    slug = meta["slug"]
    course = {
        "sheet": {
            key: meta.get(key, "") for key in ("domain", "level", "duration", "modality", "audience", "competence")
        },
        "objectives": [],
        "quiz": [],
        "passScore": 80,
        "practical": "",
        "conclusion": "",
        "trainerGuide": "",
    }
    intro, blocks = "", []
    for title, content in split(body, "#"):
        if not title:
            if content.strip():
                raise SystemExit(f"{slug} : texte avant la première section")
            continue
        if title == "Présentation":
            intro = to_html(content)
        elif title == "Objectifs":
            course["objectives"] = [
                re.sub(r"^\s*(?:[-*]|\d+\.)\s+", "", line).strip() for line in content.splitlines() if line.strip()
            ]
        elif title.startswith("Module :"):
            name, _, duration = title[len("Module :") :].partition("|")
            highlight = ""
            kept = []
            for line in content.splitlines():
                if line.startswith("!retenir "):
                    highlight = line[len("!retenir ") :].strip()
                else:
                    kept.append(line)
            parts = split("\n".join(kept), "##")
            lead = parts[0][1] if not parts[0][0] else ""
            lessons = [part for part in parts if part[0]]
            blocks.append(
                {
                    "title": name.strip(),
                    "duration": duration.strip(),
                    "paras": to_html(lead) if lead.strip() else "",
                    "highlight": highlight,
                    "subs": [{"title": t, "paras": to_html(c)} for t, c in lessons],
                }
            )
        elif title == "Quiz":
            course["quiz"] = parse_quiz(content, slug)
        elif title == "Évaluation pratique":
            course["practical"] = to_html(content)
        elif title == "Conclusion":
            course["conclusion"] = to_html(content)
        elif title == "Guide du formateur":
            course["trainerGuide"] = to_html(content)
        else:
            raise SystemExit(f"{slug} : section inconnue « {title} »")
    return {
        "slug": slug,
        "order": int(meta.get("order", 0)),
        "title": meta["title"],
        "summary": meta["summary"],
        "intro": intro,
        "blocks": blocks,
        "course": course,
    }


def main() -> None:
    courses = sorted((build(path) for path in SOURCES.glob("*.md")), key=lambda course: course["order"])
    out = DATA / "emi_parcours.json"
    out.write_text(
        json.dumps({"lang": "fr", "courses": courses}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8"
    )
    for course in courses:
        words = len(re.sub(r"<[^>]+>", " ", json.dumps(course, ensure_ascii=False)).split())
        modules, questions = len(course["blocks"]), len(course["course"]["quiz"])
        print(f"{course['slug']}: {modules} modules, {questions} questions, ~{words} mots")
    print(f"→ {out.relative_to(DATA.parent.parent)}", file=sys.stderr)


if __name__ == "__main__":
    main()
