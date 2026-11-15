"""Crée le premier administrateur SaoCheck à partir de variables d'environnement.

Usage :
    SAOCHECK_ADMIN_EMAIL=... SAOCHECK_ADMIN_PASSWORD=... python -m scripts.create_admin
ou simplement « python -m scripts.create_admin » : l'adresse et le mot de passe sont alors demandés
(le mot de passe ne s'affiche pas pendant la saisie et ne reste pas dans l'historique du terminal).
"""

import getpass
import os
import sys

from pydantic import EmailStr, TypeAdapter, ValidationError
from sqlalchemy import select

from app.core.database import SessionLocal
from app.core.security import hash_password
from app.models.user import User
from app.schemas.auth import Password


def main() -> int:
    email = (os.getenv("SAOCHECK_ADMIN_EMAIL") or "").strip().lower()
    password = os.getenv("SAOCHECK_ADMIN_PASSWORD") or ""
    name = (os.getenv("SAOCHECK_ADMIN_NAME") or "SaoCheck Administrator").strip()

    if (not email or not password) and sys.stdin.isatty():
        email = email or input("Adresse e-mail de l'administrateur : ").strip().lower()
        if not password:
            password = getpass.getpass("Mot de passe (8 caractères minimum, il ne s'affiche pas) : ")
            if getpass.getpass("Confirmez le mot de passe : ") != password:
                print("Les deux mots de passe sont différents.", file=sys.stderr)
                return 1
    if not email or not password:
        print("Définissez SAOCHECK_ADMIN_EMAIL et SAOCHECK_ADMIN_PASSWORD.", file=sys.stderr)
        return 1

    # Même contrôle qu'à la connexion : une adresse refusée ici ne pourrait jamais se connecter.
    try:
        TypeAdapter(EmailStr).validate_python(email)
    except ValidationError:
        print(f"Adresse e-mail invalide : {email}", file=sys.stderr)
        return 1

    try:
        TypeAdapter(Password).validate_python(password)
    except ValidationError:
        print("Le mot de passe doit contenir entre 8 caractères et 72 octets.", file=sys.stderr)
        return 1

    with SessionLocal() as db:
        if db.scalar(select(User.id).where(User.email == email)):
            print("Un utilisateur existe déjà avec cette adresse.")
            return 0

        user = User(
            full_name=name,
            email=email,
            password_hash=hash_password(password),
            role="administrator",
            status="active",
        )
        db.add(user)
        db.commit()
        print(f"Administrateur créé : {user.email}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
