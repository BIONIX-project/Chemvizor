import sqlalchemy as sa
from alembic import op

revision = "0002_sessions"
down_revision = "0001_initial"


def upgrade():
    columns = sa.inspect(op.get_bind()).get_columns("sessions")
    if not any(column["name"] == "csrf_token" for column in columns):
        op.execute("UPDATE sessions SET revoked=1")
        op.add_column("sessions", sa.Column("csrf_token", sa.String(128), nullable=False, server_default=""))


def downgrade():
    pass
