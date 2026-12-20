import os
from pathlib import Path

from sqlalchemy import create_engine
from sqlalchemy.ext.asyncio import async_sessionmaker, create_async_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

ENV_FILE = Path(__file__).resolve().parents[2] / ".env"
if ENV_FILE.exists():
    external_database_url = os.environ.get("DATABASE_URL")
    for line in ENV_FILE.read_text(encoding="utf-8").splitlines():
        key, separator, value = line.partition("=")
        if (
            separator
            and key.strip()
            and not key.lstrip().startswith("#")
            and (key.strip() != "DATABASE_URL" or external_database_url is None)
        ):
            parsed_key = key.strip()
            if parsed_key not in os.environ:
                os.environ[parsed_key] = value.strip().strip('"').strip("'")

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./bionix.db")
engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False, "timeout": 30} if DATABASE_URL.startswith("sqlite") else {},
    pool_pre_ping=True,
    hide_parameters=True,
)
SessionLocal = sessionmaker(engine, expire_on_commit=False)


# CLI и Alembic используют синхронный драйвер. Для запросов API отдельный пул и сессия на запрос.
async_engine = create_async_engine(
    DATABASE_URL.replace("sqlite://", "sqlite+aiosqlite://", 1),
    hide_parameters=True,
    pool_pre_ping=True,
    connect_args={"timeout": 30} if DATABASE_URL.startswith("sqlite") else {},
)
ApiSession = async_sessionmaker(async_engine, expire_on_commit=False)


class Base(DeclarativeBase):
    pass
