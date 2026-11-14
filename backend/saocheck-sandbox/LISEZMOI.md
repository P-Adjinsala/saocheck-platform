# SaoCheck · vérification de la CfA AI Sandbox

Ce dossier vérifie que l'équipe SaoCheck a bien accès à la CfA AI Sandbox. Il reprend les tests de la section 13.3 de la liste de contrôle du guide partenaire.

## Contenu

| Fichier | Rôle |
| --- | --- |
| `sandbox_check.py` | Le script de vérification (Python 3.9 ou plus, aucune bibliothèque à installer) |
| `.env.example` | Modèle du fichier de configuration |
| `lancer.bat` | Lancement sous Windows (double-clic) |
| `lancer.sh` | Lancement sous Linux ou macOS |
| `.gitignore` | Empêche d'envoyer `.env` et le rapport sur GitHub |

## Utilisation

1. Double-cliquez sur `lancer.bat` (Windows) ou lancez `./lancer.sh`. La première fois, le fichier `.env` est créé et s'ouvre.
2. Dans `.env`, collez la clé de l'équipe (`api_key`) et les deux identifiants de bases de connaissances (`private` et `epd_shared`) reçus par e-mail. Enregistrez.
3. Relancez. Les 15 vérifications s'affichent, puis le rapport est écrit dans `sandbox_check_report.json`.

## Ce qui est vérifié

1. La clé fonctionne et les modèles utilisés sont au catalogue.
2. Les deux bases de connaissances (privée et partagée) sont visibles.
3. Une conversation simple répond.
4. La recherche renvoie des extraits dans chaque base.
5. Le RAG `file_search` est réellement ancré (plusieurs milliers de tokens de prompt).
6. Le piège `metadata.vector_stores` est reconnu : réponse fluide, mais aucune recherche.
7. Les embeddings multilingues renvoient 1024 dimensions (comparaison français / arabe).
8. Un modèle inconnu (400) et une base inconnue (403) sont bien refusés.

Coût : une dizaine d'appels sur les plus petits modèles, de l'ordre d'un centime de dollar sur le budget de l'équipe.

## En cas d'échec

Envoyez à l'opérateur, dans `#cfa-tech-ai-sandbox` : l'heure UTC, l'endpoint, le statut HTTP et le `x-litellm-call-id` figurant dans le rapport.

**N'envoyez jamais la clé**, ni le fichier `.env`.
