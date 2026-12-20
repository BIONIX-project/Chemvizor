"""Личные сессии и зашифрованные секреты второго фактора."""

import sqlalchemy as sa
from alembic import op

from app.infrastructure.entities import SecondFactor

revision = "0005_account"
down_revision = "0004_session_rotation"


def upgrade():
    """Первая миграция строит актуальную схему. Дополняем только прежние установки."""
    bind = op.get_bind()
    SecondFactor.__table__.create(bind, checkfirst=True)
    if "public_id" not in {col["name"] for col in sa.inspect(bind).get_columns("sessions")}:
        op.add_column("sessions", sa.Column("public_id", sa.String(36)))
        op.add_column("sessions", sa.Column("created_at", sa.DateTime(timezone=True)))
        op.add_column("sessions", sa.Column("last_active", sa.DateTime(timezone=True)))
        op.add_column("sessions", sa.Column("device", sa.String(60)))
        op.create_index("uq_sessions_public_id", "sessions", ["public_id"], unique=True)
    op.execute(sa.text("UPDATE sessions SET revoked=1 WHERE public_id IS NULL"))


def downgrade():
    """Старая версия не проверяет второй фактор. Запрещаем неявное отключение защиты."""
    if op.get_bind().scalar(sa.text("SELECT count(*) FROM second_factors")):
        raise RuntimeError("Сначала согласуйте перенос или отключение второго фактора")
    op.execute(sa.text("UPDATE sessions SET revoked=1"))
    op.drop_table("second_factors")
    with op.batch_alter_table("sessions", recreate="always") as batch:
        for index in sa.inspect(op.get_bind()).get_indexes("sessions"):
            if index["column_names"] == ["public_id"]:
                batch.drop_index(index["name"])
        for name in ("public_id", "created_at", "last_active", "device"):
            batch.drop_column(name)
