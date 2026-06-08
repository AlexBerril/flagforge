import hashlib
from datetime import datetime, timezone
from typing import Any

from fastapi import APIRouter, Depends, Header, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_session
from models import ApiToken, Parameter

router = APIRouter(tags=["SDK"])


def hash_token(token: str) -> str:
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


def extract_bearer_token(authorization: str | None) -> str:
    if not authorization:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing Authorization header",
        )

    prefix = "Bearer "

    if not authorization.startswith(prefix):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid Authorization header",
        )

    token = authorization[len(prefix):].strip()

    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Empty token",
        )

    return token


@router.post("/sdk/evaluate")
async def evaluate_flags(
    authorization: str | None = Header(default=None),
    db: AsyncSession = Depends(get_session),
) -> dict[str, Any]:
    raw_token = extract_bearer_token(authorization)
    token_hash = hash_token(raw_token)

    token_result = await db.execute(
        select(ApiToken).where(ApiToken.token_hash == token_hash)
    )
    api_token = token_result.scalar_one_or_none()

    if api_token is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid SDK token",
        )

    if not api_token.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="SDK token is disabled",
        )

    parameters_result = await db.execute(
        select(Parameter)
        .where(
            Parameter.environment_id == api_token.environment_id,
            Parameter.is_active == True,
        )
        .order_by(Parameter.id)
    )
    parameters = parameters_result.scalars().all()

    api_token.last_used_at = datetime.now(timezone.utc)
    await db.commit()

    flags = {
        parameter.key: parameter.value
        for parameter in parameters
    }

    return {
        "environment_id": api_token.environment_id,
        "flags": flags,
    }