import argparse
import getpass
import uuid

from argon2 import PasswordHasher
from sqlalchemy import select

from app.infrastructure.db import SessionLocal
from app.infrastructure.entities import User


def create_user():
    parser = argparse.ArgumentParser()
    parser.add_argument("login")
    parser.add_argument("--role", choices=("viewer", "planner", "admin"), required=True)
    args = parser.parse_args()
    password = getpass.getpass("Password: ")
    if len(password) < 14:
        parser.error("Password must contain at least 14 characters")
    with SessionLocal.begin() as db:
        if db.scalar(select(User).where(User.login == args.login)):
            parser.error("Login already exists")
        db.add(
            User(
                id=str(uuid.uuid4()),
                login=args.login,
                password_hash=PasswordHasher().hash(password),
                role=args.role,
                active=1,
            )
        )


if __name__ == "__main__":
    create_user()
