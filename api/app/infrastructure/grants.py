"""Права процесса API после миграций PostgreSQL. Владельцем схемы остаётся мигратор."""

import os
import re

from psycopg import sql

from app.infrastructure.db import engine


def configure() -> None:
    """Создаём отдельную роль в транзакции. Пароль не передаётся через аргументы CLI."""
    password = os.environ["APP_DB_PASSWORD"]
    if not re.fullmatch("[a-fA-F0-9]{64}", password):
        raise ValueError("APP_DB_PASSWORD должен содержать 64 шестнадцатеричных символа")
    with engine.begin() as conn, conn.connection.driver_connection.cursor() as cursor:
        cursor.execute("SELECT 1 FROM pg_roles WHERE rolname='bionix_runtime'")
        verb = sql.SQL("ALTER") if cursor.fetchone() else sql.SQL("CREATE")
        cursor.execute(
            sql.SQL("{} ROLE bionix_runtime LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE PASSWORD {}").format(
                verb, sql.Literal(password)
            )
        )
        cursor.execute("GRANT USAGE ON SCHEMA public TO bionix_runtime")
        cursor.execute("GRANT SELECT, INSERT, UPDATE, DELETE ON second_factors TO bionix_runtime")
        cursor.execute("GRANT SELECT ON users TO bionix_runtime")
        cursor.execute("GRANT UPDATE(password_hash) ON users TO bionix_runtime")
        cursor.execute("GRANT SELECT, INSERT ON plans, catalog_revisions, audit_events TO bionix_runtime")
        cursor.execute("GRANT SELECT, INSERT, UPDATE ON datasets, workspace, sessions TO bionix_runtime")
        cursor.execute("GRANT SELECT, INSERT, DELETE ON previews, idempotency TO bionix_runtime")
        cursor.execute("GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO bionix_runtime")


if __name__ == "__main__":
    configure()
