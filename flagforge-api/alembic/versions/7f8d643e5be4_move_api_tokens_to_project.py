"""move api tokens to project

Revision ID: 7f8d643e5be4
Revises: acfc7bdb4528
Create Date: 2026-06-11 20:07:52.486434

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '7f8d643e5be4'
down_revision: Union[str, Sequence[str], None] = 'acfc7bdb4528'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    pass


def downgrade() -> None:
    pass