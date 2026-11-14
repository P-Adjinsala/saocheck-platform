@echo off
cd /d "%~dp0"
if not exist .env (
  copy .env.example .env >nul
  echo Le fichier .env a ete cree. Collez la cle et les identifiants, enregistrez, puis relancez.
  notepad .env
  exit /b
)
set PY=python
where python >/dev/null 2>/dev/null || set PY=py
%PY% sandbox_check.py
pause
