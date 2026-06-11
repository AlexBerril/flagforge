"""create new parameter

Revision ID: acfc7bdb4528
Revises: a70b8c51a46f
Create Date: 2026-06-11 19:29:52.747975

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'acfc7bdb4528'
down_revision: Union[str, Sequence[str], None] = 'a70b8c51a46f'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column("api_tokens", sa.Column("project_id", sa.Integer(), nullable=True))

    op.execute("""
        UPDATE api_tokens
        SET project_id = environments.project_id
        FROM environments
        WHERE api_tokens.environment_id = environments.id
    """)

    op.alter_column("api_tokens", "project_id", existing_type=sa.Integer(), nullable=False)

    op.drop_constraint("uq_api_tokens_environment_id_name", "api_tokens", type_="unique")
    op.drop_constraint("api_tokens_environment_id_fkey", "api_tokens", type_="foreignkey")

    op.create_foreign_key("api_tokens_project_id_fkey", "api_tokens", "projects", ["project_id"], ["id"], ondelete="CASCADE")
    op.create_unique_constraint("uq_api_tokens_project_id_name", "api_tokens", ["project_id", "name"])

    op.drop_column("api_tokens", "environment_id")


def downgrade() -> None:
    op.add_column("api_tokens", sa.Column("environment_id", sa.Integer(), nullable=True))

    op.execute("""
        UPDATE api_tokens
        SET environment_id = first_environment.id
        FROM (
            SELECT DISTINCT ON (project_id) id, project_id
            FROM environments
            ORDER BY project_id, id
        ) AS first_environment
        WHERE api_tokens.project_id = first_environment.project_id
    """)

    op.alter_column("api_tokens", "environment_id", existing_type=sa.Integer(), nullable=False)

    op.drop_constraint("uq_api_tokens_project_id_name", "api_tokens", type_="unique")
    op.drop_constraint("api_tokens_project_id_fkey", "api_tokens", type_="foreignkey")

    op.create_foreign_key("api_tokens_environment_id_fkey", "api_tokens", "environments", ["environment_id"], ["id"])
    op.create_unique_constraint("uq_api_tokens_environment_id_name", "api_tokens", ["environment_id", "name"])

    op.drop_column("api_tokens", "project_id")
