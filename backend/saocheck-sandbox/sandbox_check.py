"""
Vérifie l'accès de l'équipe SaoCheck à la CfA AI Sandbox (liste de contrôle, section 13.3 du guide).

Aucune dépendance : Python 3.9 ou plus suffit. La clé est lue dans un fichier .env et n'est jamais affichée.

1. Créez un fichier .env à côté de ce script (et ajoutez « .env » à votre .gitignore) :
       CFA_SANDBOX_URL=https://gateway.sandbox.codeforafrica.org
       CFA_SANDBOX_API_KEY=sk-...
       CFA_KB_PRIVATE=identifiant-de-votre-base-privée
       CFA_KB_SHARED=identifiant-de-la-base-partagée
2. Lancez :  python sandbox_check.py
3. Le résultat s'affiche et est enregistré dans sandbox_check_report.json (sans la clé).

Coût : une dizaine d'appels sur les plus petits modèles, de l'ordre d'un centime de dollar.
"""

from __future__ import annotations

import json
import os
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

HERE = Path(__file__).resolve().parent
CHAT_MODEL = "bedrock-amazon-nova-micro-v1-0"
RAG_MODEL = "bedrock-amazon-nova-lite-v1-0"
EMBED_MODEL = "bedrock-cohere-embed-multilingual-v3"
QUESTION = "Que disent les textes de référence sur la désinformation et les droits des femmes ?"
# Question de l'exemple du guide : la base partagée est en anglais et doit y répondre.
SHARED_QUESTION = "What does the Maputo Protocol say about violence against women?"
PRIVATE_QUESTION = "désinformation fact-checking Tchad"


def load_env(path: Path) -> Path | None:
    # Le Bloc-notes de Windows enregistre parfois « .env.txt » : on l'accepte aussi.
    candidates = [path, path.with_name(".env.txt"), path.with_name("env.txt")]
    found = next((candidate for candidate in candidates if candidate.is_file()), None)
    if found is None:
        return None
    # utf-8-sig : ignore la marque d'ordre des octets ajoutée par certains éditeurs Windows.
    for line in found.read_text(encoding="utf-8-sig").splitlines():
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            key, value = line.split("=", 1)
            os.environ.setdefault(key.strip(), value.strip().strip('"').strip("'").rstrip(","))
    return found


ENV_FILE = load_env(HERE / ".env")
BASE = os.environ.get("CFA_SANDBOX_URL", "https://gateway.sandbox.codeforafrica.org").rstrip("/")
KEY = os.environ.get("CFA_SANDBOX_API_KEY", "")
KB_PRIVATE = os.environ.get("CFA_KB_PRIVATE", "")
KB_SHARED = os.environ.get("CFA_KB_SHARED", "I0EME38FLG")
if not KEY:
    if ENV_FILE is None:
        sys.exit(f"Aucun fichier .env trouvé dans {HERE}.\n"
                 "Créez-le avec : copy .env.example .env   puis   notepad .env")
    sys.exit(f"Fichier lu : {ENV_FILE.name}, mais la ligne CFA_SANDBOX_API_KEY=... est absente ou vide.\n"
             "Vérifiez l'orthographe du nom, sans espace avant le signe =.")
if KEY.startswith("collez-ici"):
    sys.exit("La clé est encore celle du modèle : remplacez « collez-ici-la-cle-de-l-equipe » par la vraie clé.")
if ENV_FILE is not None and ENV_FILE.name != ".env":
    print(f"Remarque : configuration lue dans « {ENV_FILE.name} ». Renommez-le en « .env » pour qu'il soit ignoré par Git.\n")


def call(method: str, path: str, body: dict | None = None) -> tuple[int, dict, dict]:
    """Renvoie (statut HTTP, corps JSON, en-têtes utiles). Ne lève pas d'exception sur une erreur HTTP."""
    data = json.dumps(body).encode() if body is not None else None
    request = urllib.request.Request(BASE + path, data=data, method=method, headers={
        "Authorization": f"Bearer {KEY}",
        "Content-Type": "application/json",
    })
    try:
        with urllib.request.urlopen(request, timeout=90) as response:
            status, raw, headers = response.status, response.read(), response.headers
    except urllib.error.HTTPError as error:
        status, raw, headers = error.code, error.read(), error.headers
    except urllib.error.URLError as error:
        sys.exit(f"Passerelle injoignable ({error.reason}). Vérifiez votre connexion et CFA_SANDBOX_URL.")
    try:
        payload = json.loads(raw or b"{}")
    except json.JSONDecodeError:
        payload = {"raw": raw[:300].decode(errors="replace")}
    useful = {k: headers.get(k) for k in ("x-litellm-call-id", "x-litellm-response-cost") if headers.get(k)}
    return status, payload, useful


results = []


def check(name: str, ok: bool, detail: str, extra: dict | None = None) -> None:
    results.append({"test": name, "ok": ok, "detail": detail, **(extra or {})})
    print(f"{'✅' if ok else '❌'} {name} — {detail}")


def error_text(payload: dict) -> str:
    error = payload.get("error") or payload.get("detail") or payload
    if isinstance(error, dict):
        error = error.get("message") or error
    return str(error)[:200]


print(f"Passerelle : {BASE}\n")

# 1. La clé fonctionne et les modèles utiles sont au catalogue
status, payload, _ = call("GET", "/v1/models")
models = sorted(m["id"] for m in payload.get("data", []))
check("Clé valide (GET /v1/models)", status == 200, f"HTTP {status}, {len(models)} modèles")
for needed in (CHAT_MODEL, RAG_MODEL, EMBED_MODEL):
    check(f"Modèle {needed} disponible", needed in models, "présent" if needed in models else "absent du catalogue")

# 2. Bases de connaissances accessibles
status, payload, _ = call("GET", "/v1/vector_store/list")
listed = json.dumps(payload)
check("Bases de connaissances listées", status == 200, f"HTTP {status}")
for label, kb in (("privée", KB_PRIVATE), ("partagée", KB_SHARED)):
    if kb:
        check(f"Base {label} visible dans la liste", kb in listed, "oui" if kb in listed else "identifiant non trouvé")

# 3. Conversation simple
status, payload, head = call("POST", "/v1/chat/completions", {
    "model": CHAT_MODEL, "max_tokens": 40,
    "messages": [{"role": "user", "content": "Réponds en une phrase : qu'est-ce que le fact-checking ?"}],
})
answer = payload.get("choices", [{}])[0].get("message", {}).get("content", "") if status == 200 else error_text(payload)
check("Conversation (chat/completions)", status == 200, answer.strip()[:120], head)

# 4. Recherche dans chaque base : des extraits doivent revenir
kb_has_content = {}
for label, kb, question in (("privée", KB_PRIVATE, PRIVATE_QUESTION), ("partagée", KB_SHARED, SHARED_QUESTION)):
    if not kb:
        check(f"Recherche base {label}", False, "identifiant non renseigné dans .env")
        continue
    status, payload, head = call("POST", f"/v1/vector_stores/{kb}/search", {"query": question, "max_num_results": 3})
    hits = payload.get("data", []) if status == 200 else []
    kb_has_content[kb] = bool(hits)
    files = ", ".join(sorted({h.get("filename", "?") for h in hits}))[:150]
    if hits:
        detail = f"{len(hits)} extrait(s) — {files}"
    elif status != 200:
        detail = error_text(payload)
    else:  # réponse vide : on montre la forme de la réponse (sans contenu) pour le diagnostic
        detail = f"0 extrait (réponse : clés {sorted(payload)}, objet {payload.get('object')!r})"
        if label == "privée":
            detail += " — base probablement encore vide : documents à charger par un opérateur"
    check(f"Recherche base {label}", status == 200 and bool(hits), detail, head)

# 5. RAG avec file_search : la recherche doit faire grimper les tokens du prompt.
# On utilise une base qui contient des documents (la partagée tant que la privée est vide).
rag_kb = next((kb for kb in (KB_PRIVATE, KB_SHARED) if kb and kb_has_content.get(kb)), KB_SHARED)
status, payload, head = call("POST", "/v1/chat/completions", {
    "model": RAG_MODEL, "max_tokens": 80,
    "messages": [{"role": "user", "content": SHARED_QUESTION if rag_kb == KB_SHARED else PRIVATE_QUESTION}],
    "tools": [{"type": "file_search", "vector_store_ids": [rag_kb], "max_num_results": 2}],
})
tokens = payload.get("usage", {}).get("prompt_tokens", 0) if status == 200 else 0
which = "partagée" if rag_kb == KB_SHARED else "privée"
check(f"RAG file_search réellement ancré (base {which})", status == 200 and tokens > 500,
      f"prompt_tokens = {tokens} (des milliers attendus)" if status == 200 else error_text(payload), head)

# 6. Le piège : metadata.vector_stores ne déclenche AUCUNE recherche
status, payload, head = call("POST", "/v1/chat/completions", {
    "model": RAG_MODEL, "max_tokens": 40,
    "messages": [{"role": "user", "content": QUESTION}],
    "metadata": {"vector_stores": [rag_kb]},
})
tokens = payload.get("usage", {}).get("prompt_tokens", 0) if status == 200 else 0
check("Piège metadata.vector_stores reconnu", status == 200 and tokens < 200,
      f"prompt_tokens = {tokens} : réponse fluide mais NON ancrée, à ne jamais utiliser", head)

# 7. Embeddings multilingues (piste de remplacement de CamemBERT sur un petit serveur)
status, payload, head = call("POST", "/v1/embeddings", {
    "model": EMBED_MODEL, "input": ["Internet sera coupé samedi au Tchad", "الإنترنت سيُقطع يوم السبت في تشاد"],
})
vectors = [item.get("embedding", []) for item in payload.get("data", [])] if status == 200 else []
dims = len(vectors[0]) if vectors else 0
similarity = ""
if len(vectors) == 2 and dims:
    a, b = vectors
    dot = sum(x * y for x, y in zip(a, b))
    norm = (sum(x * x for x in a) ** 0.5) * (sum(y * y for y in b) ** 0.5)
    similarity = f", similarité FR/AR = {dot / norm:.2f}"
check("Embeddings 1024 dimensions", dims == 1024, f"{dims} dimensions{similarity}", head)

# 8. Les erreurs attendues sont bien reconnues
status, payload, _ = call("POST", "/v1/chat/completions", {
    "model": "modele-inexistant", "max_tokens": 5, "messages": [{"role": "user", "content": "test"}]})
# Le guide annonce 400 ; la passerelle peut aussi répondre 403 (modèle hors du catalogue de l'équipe).
check("Modèle inconnu refusé (400 ou 403)", status in (400, 403), f"HTTP {status} — {error_text(payload)[:90]}")
status, payload, _ = call("POST", "/v1/vector_stores/ZZZZZZZZZZ/search", {"query": "test"})
check("Base inconnue refusée (403)", status == 403, f"HTTP {status} — {error_text(payload)[:90]}")

# Rapport
passed = sum(r["ok"] for r in results)
report = {
    "checked_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
    "gateway": BASE,
    "passed": passed,
    "total": len(results),
    "results": results,
}
(HERE / "sandbox_check_report.json").write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")
print(f"\n{passed}/{len(results)} vérifications réussies — rapport : sandbox_check_report.json")
print("En cas d'échec, envoyez à l'opérateur l'heure UTC, l'endpoint, le statut et le x-litellm-call-id du rapport.")
print("N'envoyez jamais la clé.")
