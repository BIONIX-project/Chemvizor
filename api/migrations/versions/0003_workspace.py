"""Добавочные таблицы справочников и черновиков."""

from alembic import op
from app.infrastructure.entities import Workspace, Revision

revision = "0003_workspace"
down_revision = "0002_sessions"


def upgrade():
    for table in (Workspace.__table__, Revision.__table__):
        table.create(op.get_bind(), checkfirst=True)


def downgrade():
    for table in (Revision.__table__, Workspace.__table__):
        table.drop(op.get_bind(), checkfirst=True)
