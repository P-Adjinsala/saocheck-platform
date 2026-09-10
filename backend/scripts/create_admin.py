"""Create the first SaoCheck administrator from environment variables.
Usage: python -m scripts.create_admin
"""
import os
import sys

from sqlalchemy import select

from app.core.database import SessionLocal
from app.core.security import hash_password
from app.models.user import User

email = os.getenv("SAOCHECK_ADMIN_EMAIL")
password = os.getenv("SAOCHECK_ADMIN_PASSWORD")
name = os.getenv("SAOCHECK_ADMIN_NAME", "SaoCheck Administrator")

if not email or not password:
    print("Set SAOCHECK_ADMIN_EMAIL and SAOCHECK_ADMIN_PASSWORD")
    sys.exit(1)

with SessionLocal() as db:
    existing = db.scalar(select(User).where(User.email == email.lower()))
    if existing:
        print("Administrator already exists")
        sys.exit(0)
    user = User(full_name=name, email=email.lower(), password_hash=hash_password(password), role="admin", status="active")
    db.add(user)
    db.commit()
    print(f"Administrator created: {user.email}")
