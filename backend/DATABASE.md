# SaoCheck AI — Schéma PostgreSQL

La base PostgreSQL est organisée autour du cycle de fact-checking :

`source → content → claim → investigation → evidence → AI analysis → alert/fact-check`

## Tables

- `users` : comptes, rôles et statuts.
- `sources` : sources surveillées et score de fiabilité.
- `contents` : contenus collectés depuis les sources.
- `claims` : affirmations à vérifier, y compris les soumissions citoyennes.
- `investigations` : dossiers de vérification et affectation aux analystes.
- `evidence` : éléments de preuve utilisés dans une investigation.
- `ai_analyses` : sorties des modèles IA et niveau de confiance.
- `alerts` : alertes de risque associées aux claims.
- `fact_checks` : verdict final validé et publiable.

## Relations principales

- `sources 1 → N contents`
- `contents 1 → N claims`
- `users 1 → N claims`
- `claims 1 → N investigations`
- `users 1 → N investigations` via `assigned_to`
- `investigations 1 → N evidence`
- `claims 1 → N ai_analyses`
- `claims 1 → N alerts`
- `claims 1 → 1 fact_checks`
- `users 1 → N fact_checks` via `validated_by`

## Migration

```bash
cd backend
alembic upgrade head
```

Pour revenir à zéro dans un environnement de développement :

```bash
alembic downgrade base
alembic upgrade head
```
