"""Переход на подписанные сессии. Прежние токены не подлежат восстановлению."""

import sqlalchemy as sa
from alembic import op

revision = "0004_session_rotation"
down_revision = "0003_workspace"


def upgrade():
    """Очищаем старые CSRF и завершаем существующие сессии без изменения рабочих документов."""
    op.execute(sa.text("UPDATE sessions SET revoked=1, csrf_token=''"))


def downgrade():
    """При откате пользователи также должны пройти повторный вход."""
    op.execute(sa.text("UPDATE sessions SET revoked=1, csrf_token=''"))
