<div align="center">

<img src="docs/assets/en/banner.svg" alt="SaoCheck — AI-assisted information verification, under human editorial control" width="100%">

<br>

<a href="README.md"><img src="https://img.shields.io/badge/FR-Fran%C3%A7ais-4b5563?style=for-the-badge&labelColor=374151" alt="Français"></a>
<a href="README.en.md"><img src="https://img.shields.io/badge/EN-English-af101a?style=for-the-badge&labelColor=7f0d14" alt="English"></a>
<a href="README.ar.md"><img src="https://img.shields.io/badge/AR-%D8%A7%D9%84%D8%B9%D8%B1%D8%A8%D9%8A%D8%A9-4b5563?style=for-the-badge&labelColor=374151" alt="العربية"></a>

<br>

[![Demo](https://img.shields.io/badge/demo-online-af101a?style=flat-square&labelColor=1f2937)](https://saocheck-demo.netlify.app)
[![Frontend](https://img.shields.io/badge/frontend-React%20%C2%B7%20TypeScript%20%C2%B7%20Tailwind-4b5563?style=flat-square&labelColor=1f2937)](#tech-stack)
[![Backend](https://img.shields.io/badge/backend-FastAPI%20%C2%B7%20PostgreSQL-4b5563?style=flat-square&labelColor=1f2937)](#tech-stack)
[![AI](https://img.shields.io/badge/AI-CamemBERT%20%C2%B7%20scikit--learn-4b5563?style=flat-square&labelColor=1f2937)](#automated-analysis)
[![Tests](https://img.shields.io/badge/tests-126%20passing-3f8f5a?style=flat-square&labelColor=1f2937)](#quality-and-tests)
[![Languages](https://img.shields.io/badge/languages-FR%20%C2%B7%20EN%20%C2%B7%20AR-4b5563?style=flat-square&labelColor=1f2937)](#features)
[![Licence](https://img.shields.io/badge/licence-to%20be%20decided-9ca3af?style=flat-square&labelColor=1f2937)](#licence)

**[Live demo](https://saocheck-demo.netlify.app)** · **[Overview](#overview)** · **[Features](#features)** · **[Monitoring](#automated-monitoring)** · **[AI analysis](#automated-analysis)** · **[Getting started](#getting-started)** · **[Roadmap](#roadmap)**

</div>

---

## Overview

**SaoCheck** is the fact-checking platform of [SaoCheck](https://saocheck.org), an initiative of **WenakLabs**, built as part of **Code for Africa's AI for Good Fellowship** (SaoCheck AI project). It helps newsrooms in Chad and the Sahel spot, prioritise and verify misleading information, then publish their fact-checks.

It combines a **public portal** (fact-checks, media literacy, activities) with a **dashboard** for the team: automated monitoring of the press and Facebook pages, investigations, an editorial workflow and automated analysis. The AI finds rumours that have already been checked and suggests a manipulation type and a topic; **the verdict is always a human decision**.

**Live demo: [saocheck-demo.netlify.app](https://saocheck-demo.netlify.app)** (public portal; the dashboard is restricted to team accounts). The interface is available in French, English and Arabic.

<p align="center">
  <img src="docs/assets/en/stats.svg" alt="65 screens, 110 API operations, 27 tables, 126 automated tests, 450 reference claims, 3 languages" width="100%">
</p>

> [!IMPORTANT]
> **Online as a demo version** since November 2026: site on Netlify, API on Render, PostgreSQL database on Neon. Monitoring runs every hour: as of 14 December 2026, **1,683 items** collected over 30 days and **21 sources** followed, **15 of them connected**: 5 RSS feeds of news sites and 10 of the 16 Facebook pages of Chadian media (read through RSS feeds). Next steps: a pilot with the newsroom, other social networks, richer training data.

---

## Screenshots

<table>
  <tr>
    <td width="50%"><img src="docs/assets/screenshots/portail-accueil.jpg" alt="Public portal home page"><br><sub><b>Public portal</b> · home page</sub></td>
    <td width="50%"><img src="docs/assets/screenshots/analyse-ia.jpg" alt="Automated analysis of a rumour"><br><sub><b>Investigations</b> · automated analysis and similar fact-checks</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/assets/screenshots/tableau-de-bord.jpg" alt="Team dashboard"><br><sub><b>Dashboard</b> · collected content, signals, alerts, AI confidence</sub></td>
    <td width="50%"><img src="docs/assets/screenshots/veille.jpg" alt="Monitoring with Already checked badges"><br><sub><b>Monitoring</b> · latest signals, risk, “Already checked?” badge, keywords</sub></td>
  </tr>
</table>

<details>
<summary><b>More screens</b> (sources, media literacy courses and certificate, public fact-checks, publications, AI configuration)</summary>
<br>
<table>
  <tr>
    <td width="50%"><img src="docs/assets/screenshots/portail-verifications.jpg" alt="Public fact-check list"><br><sub><b>Fact-checks</b> · search and filters by verdict, topic, date</sub></td>
    <td width="50%"><img src="docs/assets/screenshots/publications.jpg" alt="Publications management"><br><sub><b>Publications</b> · draft or direct publication, 4 content types</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/assets/screenshots/sources.jpg" alt="Monitoring sources in their platform colours"><br><sub><b>Sources</b> · press (RSS) and Facebook pages read through RSS feeds</sub></td>
    <td width="50%"><img src="docs/assets/screenshots/education.jpg" alt="Media literacy area"><br><sub><b>Media literacy</b> · 8 training courses</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/assets/screenshots/cours-emi.jpg" alt="Overview of a media literacy training course"><br><sub><b>Media literacy course</b> · course sheet, objectives, programme, graded quiz</sub></td>
    <td width="50%"><img src="docs/assets/screenshots/attestation.jpg" alt="PDF certificate of completion"><br><sub><b>Certificate</b> · PDF generated in the browser after the quiz</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/assets/screenshots/administration-ia.jpg" alt="AI settings in the administration"><br><sub><b>Administration</b> · model status and AI configuration</sub></td>
    <td width="50%"></td>
  </tr>
</table>
<sub>Screenshots of the French interface. Dashboard: online demo, 14 December 2026. Publications, media literacy, course and certificate: 14 December 2026; other screens: 8 December 2026. Local captures use a demo database: SaoCheck's published articles, the 450-claim reference base, demo signals and figures, analysis in “lexical comparison” mode (without downloading CamemBERT).</sub>
</details>

---

## Features

| Module | What the platform does | Status |
| --- | --- | :---: |
| **Public portal** | Fact-checks with search and filters, detailed pages, public corrections, activities, partners, ClaimReview structured data, real 404 page, link previews (Open Graph), sitemap | ✅ |
| **Media literacy** | 8 training courses (course sheet, objectives, modules and lessons, case studies, graded quiz with PDF certificate, practical assessment, trainer's guide), progress saved on the device, FR / EN / AR | ✅ |
| **Public forms** | Submit information (with files), report an error, suggest a topic, contact, newsletter | ✅ |
| **Accounts and roles** | Fact-checker, editor, editor-in-chief, administrator; sign-up subject to approval, invitation links | ✅ |
| **Dashboard** | Indicators over 24 h, 7 or 30 days: collected content, signals to verify, alerts, AI confidence, recent reports | ✅ |
| **Monitoring** | Signals, risk levels, tracked keywords, CSV export, breakdown by platform, “Already checked?” badge | ✅ |
| **Automated collection** | RSS feeds of online news sites and Facebook pages read through RSS feeds (rss.app), every hour | ✅ |
| **Investigations** | Analysis of text, links, audio, documents or account networks; analysis history | ✅ |
| **Editorial workflow** | Draft → direct publication by the writer (no approval chain); “Publish” button enabled only when the content is complete; unpublishing with a note, corrections log | ✅ |
| **Publications** | Content type chosen at creation (free-text fact-check, article, media literacy course, report); images, tables, charts, videos, featured image; downloadable PDF and Word documents for reports and courses | ✅ |
| **Inbox** | Handling of messages from the public, turning a submission into a signal | ✅ |
| **Sources** | Linking monitoring accounts, RSS feed attached to a Facebook page, connection test, on-demand collection, encrypted tokens | ✅ |
| **Settings** | Profile, photo, language, notifications, password | ✅ |
| **Similar fact-checks** | Already-checked rumours found by meaning (CamemBERT) | ✅ |
| **Type and topic** | 7 manipulation types and official topics, shown as hints | 🧪 |
| **Suggested verdict** | Turns on only above reliability thresholds, with the administration's approval | 🔒 |
| **Other networks** | X, Telegram, WhatsApp, TikTok: plugging into the ingestion API that is already in place (`POST /contents/batch`) | 🗓️ |
| **Hosting** | Live demo (Netlify, Render, Neon, HTTPS) ✅; permanent hosting, backups and e-mails 🗓️ | 🚧 |

<sub>✅ operational · 🚧 partly done · 🧪 hint, reliability improving · 🔒 disabled by design · 🗓️ planned</sub>

---

## Architecture

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'primaryColor': '#ffffff', 'primaryBorderColor': '#9ca3af', 'primaryTextColor': '#1f2937', 'lineColor': '#9ca3af', 'clusterBkg': '#f9fafb', 'clusterBorder': '#e5e7eb'}}}%%
flowchart TB
    PUB(["Public"]) --> PORTAL
    TEAM(["Editorial team<br/>and administration"]) --> DASH
    FEEDS(["Online press (RSS)<br/>Facebook pages (rss.app feeds)"]) -- "hourly collection<br/>GitHub Actions" --> API

    subgraph FRONT["Frontend · React + TypeScript"]
        direction LR
        PORTAL["Public portal<br/>28 pages · FR / EN / AR"]
        DASH["Dashboard<br/>28 screens"]
    end

    PORTAL -- "REST /api/v1" --> API
    DASH -- "REST /api/v1 · JWT" --> API

    API["FastAPI · 110 operations<br/>accounts and roles · monitoring and collection · investigations<br/>editorial workflow · public forms"]

    subgraph IA["Analysis engine"]
        direction LR
        ENC["Encoder<br/>sentence-CamemBERT"] --> IDX["Similarity<br/>index"]
        ENC --> CLF["Classifiers<br/>scikit-learn"]
    end

    API -- "claim analysis" --> ENC
    API --> DB[("PostgreSQL · 27 tables")]
    API --> FILES[("Uploaded files")]
    IDX -. "vectors" .-> DB

    classDef accent fill:#af101a,stroke:#af101a,color:#ffffff
    classDef dark fill:#1f2937,stroke:#1f2937,color:#ffffff
    class API accent
    class DB,FILES dark
```

<sub>Demo: site on **Netlify** (which forwards `/api` to the API), API on **Render**, PostgreSQL on **Neon**. Uploaded files are stored in the database (`STORAGE_BACKEND=database`), because Render's disk is wiped at every restart.</sub>

---

## Automated monitoring

| Source | How it is read | Setup |
| --- | --- | --- |
| **Online press** | RSS or Atom feeds of news sites (Tchad Infos, Alwihda Info, Journal du Tchad, Le Pays, allAfrica…) | `python -m scripts.add_press_sources` |
| **Facebook pages** | Facebook publishes no feeds: a conversion service ([rss.app](https://rss.app)) creates one per page, and monitoring reads it like a news site's feed | Sources → “⋮” → *Link an RSS feed* |
| **Other collectors** | Any program can push content | `POST /contents/batch` |

- **Every hour**, the GitHub Actions workflow [`veille.yml`](.github/workflows/veille.yml) wakes the API up and asks it to read the sources that are due (`X-Collect-Token` header).
- Only articles from the last 7 days are taken; an article already received is not stored twice.
- An article becomes a **signal** if it contains a tracked keyword or if the automated analysis strongly matches it with an already-checked rumour. The others remain available and feed the keyword counts.
- The addresses read are checked: no internal addresses, controlled redirects, limited size.

---

## Automated analysis

SaoCheck's AI is designed as a **triage aid**, not a judge. It publishes nothing and never writes a verdict.

<p align="center">
  <img src="docs/assets/en/pipeline.svg" alt="Pipeline: rumour, CamemBERT encoding, three building blocks, team decision, publication" width="100%">
</p>

| Building block | Role | Status |
| --- | --- | --- |
| **1. Similar fact-checks** | Compares each rumour, by meaning, with the 450 reference claims, published articles and monitoring signals. Above the strong threshold: “Already checked?”, with the verdict and the source. | In service |
| **2. Type and topic** | Suggests one of the 7 manipulation types and an official topic; a reliable topic fills the field if it is empty. | In service, as a hint |
| **3. Suggested verdict** | “False or misleading” or “true”, computed on a text stripped of rephrasing patterns. | Disabled (F1 0.63 < 0.75) |

### Data and results

<p align="center">
  <img src="docs/assets/en/dataset.svg" alt="Reference base composition by source and by verdict" width="100%">
</p>

<p align="center">
  <img src="docs/assets/en/ai-results.svg" alt="Classifier macro F1 and F1 by manipulation type" width="100%">
</p>

> [!NOTE]
> Results of 24 October 2026, from 5-fold cross-validation on 401 validated claims, never splitting two rephrasings of the same rumour. Each training run produces a report (`ai_models/rapport.md`) reviewed by the team.

<details>
<summary><b>Why not a simple verdict classifier?</b></summary>
<br>

- The first CamemBERT model, trained on X-Fact (198 claims), predicted “false” for everything with 5 classes (macro F1 0.11) and caught only one false claim in eleven in the binary version (F1 0.44).
- On the consolidated base, a naive rule (“verb in the conditional mood → false”) does as well as a text model (F1 0.60 vs 0.59): 170 of 316 false claims use the conditional, against 1 of 77 true claims.
- A claim alone does not tell whether it is true; only evidence does. The model would learn fact-checkers' style, not truthfulness.

Hence the choice of three building blocks, and of a suggested verdict that turns on only once its reliability is proven.
</details>

<details>
<summary><b>Safeguards</b></summary>
<br>

- The AI never writes a verdict; the team decides and publishes.
- The suggested verdict requires a macro F1 ≥ 0.75, a recall ≥ 0.6 for each class **and** the administration's approval.
- Classifiers are only used with the sentence model they were trained with.
- If CamemBERT is unavailable, a lexical comparison takes over and the interface says so.
- Every analysis is recorded with the model name, so it can be traced.
</details>

---

## Editorial workflow

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'primaryColor': '#f3f4f6', 'primaryBorderColor': '#9ca3af', 'primaryTextColor': '#1f2937', 'lineColor': '#6b7280'}}}%%
stateDiagram-v2
    direction LR
    [*] --> Draft : new publication (type chosen)
    Draft --> Draft : save
    Draft --> Published : direct publication (complete content)
    Published --> Unpublished : unpublish with note
    Unpublished --> Published : republish
    Published --> Published : public correction
```

There is no approval chain: the writer saves a draft or publishes directly. The “Publish” button stays grey and disabled until the required elements are filled in. The author, an editor, the editor-in-chief or an administrator can take over, publish, correct or unpublish a publication; the API checks and logs every action. Any change to a published article still requires a correction note shown on the portal.

---

## Data model

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'primaryColor': '#ffffff', 'primaryBorderColor': '#9ca3af', 'primaryTextColor': '#1f2937', 'lineColor': '#9ca3af'}}}%%
erDiagram
    SOURCE ||--o{ CONTENT : collects
    CONTENT ||--o{ CLAIM : contains
    CLAIM ||--o{ INVESTIGATION : "is investigated in"
    CLAIM ||--o{ AI_ANALYSIS : "is analysed by"
    CLAIM ||--o{ ALERT : triggers
    CLAIM ||--o{ FACT_CHECK : "leads to"
    INVESTIGATION ||--o{ EVIDENCE : gathers
    USER ||--o{ INVESTIGATION : "is assigned to"
    USER ||--o{ FACT_CHECK : writes
    FACT_CHECK ||--o{ CORRECTION : publishes
    REFERENCE_CLAIM ||--o{ AI_EMBEDDING : "is encoded as"

    CLAIM {
        string reference "SIG-0001"
        text claim_text
        string thematique
        string risk_level
        string status
    }
    AI_ANALYSIS {
        string model
        string prediction
        float confidence
        json details "similar items, type, topic"
    }
    FACT_CHECK {
        string slug
        string status "5 states"
        string verdict "8 official verdicts"
        html context
        html conclusion
    }
    REFERENCE_CLAIM {
        string external_id "TD-AC-001"
        text claim_text
        string verdict
        string manipulation_type
        string thematique
    }
```

<details>
<summary><b>The 27 tables</b></summary>
<br>

| Area | Tables |
| --- | --- |
| Accounts | `users`, `password_tokens` |
| Monitoring | `sources`, `source_events`, `contents`, `claims`, `alerts`, `watch_keywords` |
| Investigations | `investigations`, `investigation_files`, `evidence` |
| Editorial | `fact_checks`, `fact_check_events`, `fact_check_corrections`, `publications`, `publication_backups` |
| Public | `public_submissions`, `submission_files`, `error_reports`, `topic_suggestions`, `contact_messages`, `newsletter_subscribers` |
| AI analysis | `ai_analyses`, `ai_embeddings`, `reference_claims` |
| Files | `stored_files` (uploaded files stored in the database) |
| Settings | `app_settings` |

Alembic migrations: `0001_initial` → `0002_public_inputs` → `0003_editorial_fact_checks` → `0004_dashboard` → `0005_ai` → `0006_stored_files` → `0007_emi_cours` → `0008_pages_facebook` → `0009_source_feed_url` → `0010_publication_directe` → `0011_parcours_emi`, each one carrying existing data over.
</details>

---

## Tech stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React, TypeScript (strict), Vite, Tailwind CSS, React Router, Font Awesome · FR / EN / AR interface (Arabic text right-aligned) |
| **Backend** | Python, FastAPI, SQLAlchemy 2, Alembic, Pydantic 2, PostgreSQL |
| **Security** | bcrypt, JWT tokens, rate limiting, Fernet encryption of source tokens, HTML sanitising (nh3), checks on the real content of files |
| **AI** | sentence-transformers (`dangvantuan/sentence-camembert-base`), PyTorch CPU, scikit-learn, NumPy |
| **Quality** | pytest on a real PostgreSQL database, Ruff, strict TypeScript compilation, Playwright browser runs |
| **Deployment** | Demo: Netlify (site), Render (API), Neon (PostgreSQL), GitHub Actions (hourly collection). Production: WenakLabs server with Docker Compose and nginx, at www.saocheck.org ([guide, in French](deployment/production/README.md)) |

---

## Getting started

**Requirements:** Git, Python 3.11 or later, Node.js 18 or later, PostgreSQL 14 or later.

### 1. Database

Create a user and two databases (the test database name must end with `_test`):

```sql
CREATE USER saocheck WITH PASSWORD 'choose-a-password';
CREATE DATABASE saocheck OWNER saocheck;
CREATE DATABASE saocheck_test OWNER saocheck;
```

### 2. API

<details open>
<summary><b>Windows (PowerShell)</b></summary>

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env        # then fill in SECRET_KEY, CREDENTIALS_KEY, POSTGRES_*
alembic upgrade head

$env:SAOCHECK_ADMIN_EMAIL = "you@example.org"
$env:SAOCHECK_ADMIN_PASSWORD = "AStrongPassword"
python -m scripts.create_admin

uvicorn app.main:app --reload
```
</details>

<details>
<summary><b>Linux / macOS</b></summary>

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env               # then fill in SECRET_KEY, CREDENTIALS_KEY, POSTGRES_*
alembic upgrade head
SAOCHECK_ADMIN_EMAIL=you@example.org SAOCHECK_ADMIN_PASSWORD=AStrongPassword python -m scripts.create_admin
uvicorn app.main:app --reload
```
</details>

Check: `http://localhost:8000/api/v1/health/database` returns `{"status":"ok","database":"connected"}`. Interactive documentation: `http://localhost:8000/docs` (outside production).

### 3. Frontend

```bash
cd frontend
npm install
echo "VITE_API_BASE_URL=http://localhost:8000/api/v1" > .env
npm run dev
```

The site runs at `http://localhost:5173`; the dashboard is at `/connexion`.

### 4. Automated analysis (recommended)

```bash
cd backend
pip install torch --index-url https://download.pytorch.org/whl/cpu
pip install -r requirements-ai.txt
python -m scripts.import_reference_claims Base_de_donnee_SaoCheck.AI.xlsx
python -m scripts.train_ai_models          # writes ai_models/rapport.md
```

Then, in the dashboard: **Administration → AI configuration → Reload**. On first launch, the CamemBERT model (about 450 MB) is downloaded and cached.

> [!TIP]
> If the download stops, set `HF_HUB_DISABLE_XET=1` and run it again: the transfer resumes where it stopped.

<details>
<summary><b>With Docker (API + PostgreSQL)</b></summary>

```bash
cd backend
cp .env.example .env
docker compose up --build          # migrations run when the API starts
```
</details>

<details>
<summary><b>Main environment variables</b></summary>
<br>

| Variable | Role |
| --- | --- |
| `SECRET_KEY` | Token signing; at least 32 random characters in production |
| `CREDENTIALS_KEY` | Fernet key used to encrypt source tokens |
| `POSTGRES_SERVER`, `POSTGRES_PORT`, `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` | PostgreSQL connection |
| `CORS_ORIGINS` | Addresses allowed to call the API |
| `DASHBOARD_URL`, `SITE_URL`, `PUBLIC_API_URL` | Links sent in e-mails and public address of images |
| `STORAGE_BACKEND` | `disk` (`UPLOAD_DIR` folder) or `database` (hosts without a persistent disk) |
| `COLLECT_TOKEN` | Token for scheduled collection (same value as the GitHub secret `SAOCHECK_COLLECT_TOKEN`) |
| `CFA_SANDBOX_*` | Code for Africa AI Sandbox (team key in the server's `.env`, never in the repository) |
| `UPLOAD_DIR`, `MAX_UPLOAD_MB`, `MAX_ANALYSIS_MB` | File storage and size |
| `SMTP_*`, `NOTIFY_EMAILS` | Sending e-mails (disabled when empty) |
| `AI_EMBEDDING_MODEL`, `AI_MODELS_DIR`, `AI_MATCH_MIN`, `AI_MATCH_STRONG` | Sentence model, classifiers and similarity thresholds |

The full, commented list is in `backend/.env.example`.
</details>

> [!CAUTION]
> Never commit a `.env` file, a password or a key, not even in a `.env.example` file: these templates only contain dummy values. `.env` and `.env.*` files, the `.venv`, `uploads/` and `ai_models/` folders and `*.joblib` models are ignored by Git.

---

## API

<details>
<summary><b>Main routes</b> (prefix <code>/api/v1</code>)</summary>
<br>

| Resource | Routes |
| --- | --- |
| Health | `GET /health`, `GET /health/database` |
| Authentication | `POST /auth/register`, `POST /auth/login`, `GET/PATCH /auth/me`, `POST /auth/me/password`, `POST /auth/password/forgot`, `POST /auth/password/reset` |
| Members | `GET/POST /users`, `GET/PATCH/DELETE /users/{id}`, `POST /users/{id}/invitation` |
| Sources | `GET/POST /sources`, `GET /sources/overview`, `GET/PATCH/DELETE /sources/{id}`, `GET /sources/{id}/events`, `POST /sources/{id}/test`, `POST /sources/{id}/collect`, `POST /sources/collect`, `POST /sources/collect/scheduled` |
| Content | `GET/POST /contents`, `POST /contents/batch` (collectors) |
| Signals | `GET/POST /claims` (with counts by risk level), `GET/PATCH /claims/{id}`, `GET /claims/{id}/signal` |
| Alerts and keywords | `GET/POST /alerts`, `PATCH /alerts/{id}`, `GET/POST /keywords`, `PATCH/DELETE /keywords/{id}`, `GET/PATCH /settings` |
| Investigations | `GET/POST /investigations`, `POST /investigations/analyses`, `GET/PATCH /investigations/{id}` |
| AI analysis | `GET /ai/status`, `POST /ai/similar`, `POST /ai/knowledge`, `GET/POST /ai/claims/{id}/analysis`, `POST /ai/reindex`, `POST /ai/analyze-pending` |
| Fact-checks | `GET/POST /fact-checks`, `GET/PATCH/DELETE /fact-checks/{id}`, `POST /fact-checks/{id}/transitions` |
| Publications | `GET/POST /publications`, `GET/PATCH/DELETE /publications/{id}`, `POST /publications/{id}/status`, `POST /media/images`, `POST /media/documents` |
| Portal | `GET /public/fact-checks`, `GET /public/fact-checks/{slug}`, `GET /public/fact-checks/verdict-counts`, `GET /public/corrections`, `GET /public/redirects`, `GET /public/publications`, `GET /public/publications/{slug}`, `GET /public/media/{file}`, `GET /public/documents/{file}`, `GET /public/dashboard/*` (observatory) |
| Public forms | `POST /public/contact`, `/public/error-reports`, `/public/topic-suggestions`, `/public/newsletter`, `/public/submissions` |
| Inbox | `GET /inbox/{type}`, `GET/PATCH /inbox/{type}/{id}`, `POST /inbox/submissions/{id}/claim` |
| Dashboard | `GET /dashboard/stats`, `GET /dashboard/overview`, `GET /dashboard/monitoring` |

Details are in `backend/README.md` (in French) and in the interactive documentation at `/docs`.
</details>

---

## Quality and tests

```bash
cd backend
pip install -r requirements-dev.txt
pytest                     # 126 tests on a dedicated PostgreSQL database (saocheck_test)
ruff check app scripts tests

cd ../frontend
npx tsc -b --noEmit        # strict TypeScript compilation
npm run lint               # oxlint
npm run build
```

The tests cover accounts and roles, the editorial workflow, public forms, media, monitoring and collection (RSS feeds, Facebook pages through feeds, internal addresses refused), media literacy courses, consistency between migrations and models, and the automated analysis (similar items, classifiers, locked verdict). The main dashboard journeys have also been checked in an automated browser.

---

## Repository structure

<details>
<summary><b>Tree</b></summary>

```text
saocheck-platform/
├── .github/workflows/       # veille.yml: hourly collection
├── deployment/production/   # production: Docker Compose, nginx, HTTPS, backups (see its README)
├── frontend/
│   └── src/
│       ├── components/      # ai, auth, editor, layout, public, ui
│       ├── content/ data/   # portal texts, media literacy courses, partners
│       ├── hooks/           # scrollable lists…
│       ├── pages/           # public (portal), dashboard (team), auth
│       ├── services/        # API client, cache, per-domain access (ai, team, editorial…)
│       ├── context/         # authentication, language
│       ├── i18n/            # FR / EN / AR translations
│       ├── constants/ types/ utils/
│       └── App.tsx
├── backend/
│   ├── app/
│   │   ├── ai/              # encoders, similarity index, classifiers, analysis
│   │   ├── api/endpoints/   # 18 route modules
│   │   ├── core/            # configuration, security, limits, encryption
│   │   ├── models/ schemas/ services/
│   │   └── main.py
│   ├── alembic/versions/    # 0001 → 0011
│   ├── scripts/             # create_admin, add_press_sources, import_fact_checks, import_reference_claims,
│   │                        # train_ai_models, sandbox_ingest, legacy_redirects, server_start.sh
│   ├── saocheck-sandbox/    # access check for the Code for Africa AI Sandbox
│   ├── tests/               # 20 files, 126 tests
│   ├── requirements.txt  requirements-ai.txt  requirements-dev.txt
│   └── docker-compose.yml
└── docs/assets/             # figures and screenshots for this README (English and Arabic figures: docs/assets/en, docs/assets/ar)
```
</details>

The code and its comments are written in French, the working language of the SaoCheck team.

---

## Roadmap

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'cScale0': '#1f2937', 'cScaleLabel0': '#ffffff', 'cScale1': '#4b5563', 'cScaleLabel1': '#ffffff', 'cScale2': '#af101a', 'cScaleLabel2': '#ffffff', 'cScale3': '#9ca3af', 'cScaleLabel3': '#1f2937'}}}%%
timeline
    title SaoCheck — roadmap
    section Done
        Foundations : Specifications : Information architecture : Design system and mock-ups
        Platform : Public portal connected to the API : Dashboard and editorial workflow : Accounts, roles, settings
        AI analysis : 450-claim base : CamemBERT similar fact-checks : Type and topic
        Going live : Netlify, Render, Neon demo : Hourly press and Facebook monitoring : Media literacy courses
        Media literacy : 8 training courses : Graded quiz and certificate : Direct publication
    section In progress
        Opening up : Code for Africa Demo Day : Open-source code
    section Next steps
        Monitoring : Other social networks : Meta Content Library
        Data : 122 true regional claims : Retraining and decision on the verdict
        Pilot : SaoCheck newsroom : User feedback : Permanent hosting
```

---

## Principles

| Principle | Commitment |
| --- | --- |
| **Human in the loop** | The AI suggests, the team decides. No verdict is ever set automatically. |
| **Traceability** | Claim → evidence → analysis → decision → verdict: every step is recorded. |
| **Transparency** | Public corrections, cited sources, documented model scores and limits. |
| **Local context** | Sources, languages and information realities of Chad and the Sahel. |

---

## Team and background

SaoCheck is developed by **Pantouin Adjinsala** ([P-Adjinsala](https://github.com/P-Adjinsala)), AI for Good Fellow at **Code for Africa**, with **WenakLabs** and SaoCheck's editorial team in Chad.

## Contributing

```bash
git checkout -b feature/feature-name
git commit -m "feat: short description"
git push origin feature/feature-name
```

Commit conventions: `feat`, `fix`, `refactor`, `docs`, `test`, `chore`, `style`. Before a pull request: `pytest`, `ruff check`, `npx tsc -b --noEmit` and `npm run build` must pass.

## Security

To report a vulnerability, write to **contact@wenaklabs.org** rather than opening a public issue. No secret may enter the repository: keys and passwords stay in the hosts' environment variables.

## Licence

To be decided.

> [!WARNING]
> SaoCheck is a verification aid. Its automated analyses support decisions: they must be checked against sources and validated by a fact-checker.

<div align="center">
<br>
<sub><b>SaoCheck</b> · For more reliable, transparent and accessible information in Chad and the Sahel.</sub>
<br>
<sub>Detect · Analyse · Verify · Publish</sub>
</div>
