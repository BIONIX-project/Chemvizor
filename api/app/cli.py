import argparse
import getpass
import sys
import uuid

from argon2 import PasswordHasher
from sqlalchemy import select

from app.infrastructure.db import SessionLocal
from app.infrastructure.entities import User


def create_user():
    parser = argparse.ArgumentParser()
    parser.add_argument("login")
    parser.add_argument("--role", choices=("viewer", "planner", "admin"), required=True)
    parser.add_argument("--password-stdin", action="store_true")
    args = parser.parse_args()
    if not 1 <= len(args.login) <= 120 or any(c.isspace() for c in args.login):
        parser.error("Логин должен содержать от 1 до 120 символов без пробелов")
    # Windows передаёт CRLF. Убираем только конец строки, сохраняя значимые пробелы.
    if args.password_stdin:
        if sys.stdin.isatty():
            parser.error("Для интерактивного ввода используйте скрытое приглашение")
        password = sys.stdin.buffer.readline(4098).decode("utf-8").rstrip("\r\n")
    else:
        password = getpass.getpass("Пароль: ")
    if not 14 <= len(password) <= 1024:
        parser.error("Пароль должен содержать от 14 до 1024 символов")
    with SessionLocal.begin() as db:
        if db.scalar(select(User).where(User.login == args.login)):
            parser.error("Логин уже занят")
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
