import hashlib
import secrets
from fastapi import Depends, APIRouter, HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.deps import CurrentUser, get_current_user
from app.database import get_session
from models import ApiToken, Environment, Project
from app.schemas import ApiTokenResponse, ApiTokenCreate, ApiTokenCreatedResponse, ApiTokenUpdate

router = APIRouter(tags=["Tokens"])

def hash_token(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()

@router.post(
    "/environments/{environment_id}/tokens",
    response_model=ApiTokenCreatedResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_token(
    environment_id: int,
    data: ApiTokenCreate,
    db: AsyncSession = Depends(get_session),
    user: CurrentUser = Depends(get_current_user),
):
    result = await db.execute(
        select(Environment)
        .join(Project, Environment.project_id == Project.id)
        .where(
            Environment.id == environment_id,
            Project.user_id == user.id,
        )
    )
    environment = result.scalar_one_or_none()
    if environment is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Environment not found",
        )
    raw_token = "sdk_live_" + secrets.token_urlsafe(32)
    token_hash = hash_token(raw_token)
    token_prefix = raw_token[:20]
    api_token = ApiToken(
        name=data.name,
        environment_id=environment.id,
        token_hash=token_hash,
        token_prefix=token_prefix,
        is_active=True,
        last_used_at=None,
    )
    db.add(api_token)
    try:
        await db.commit()
    except IntegrityError:
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Token with this name already exists",
        )
    await db.refresh(api_token)
    return {
        "id": api_token.id,
        "name": api_token.name,
        "environment_id": api_token.environment_id,
        "plain_token": raw_token,
        "token_prefix": api_token.token_prefix,
        "is_active": api_token.is_active,
        "created_at": api_token.created_at,
        "last_used_at": api_token.last_used_at,
    }


@router.patch(
    "/environments/{environment_id}/tokens/{token_id}",
    response_model=ApiTokenResponse,
)
async def update_token(
    environment_id: int,
    token_id: int,
    data: ApiTokenUpdate,
    db: AsyncSession = Depends(get_session),
    user: CurrentUser = Depends(get_current_user),
):
    result = await db.execute(
        select(ApiToken)
        .join(Environment, ApiToken.environment_id == Environment.id)
        .join(Project, Environment.project_id == Project.id)
        .where(
            ApiToken.id == token_id,
            Environment.id == environment_id,
            Project.user_id == user.id,
        )
    )

    token = result.scalar_one_or_none()

    if token is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Token not found",
        )

    if data.name is not None:
        token.name = data.name

    if data.is_active is not None:
        token.is_active = data.is_active

    try:
        await db.commit()
    except IntegrityError:
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Token with this name already exists",
        )

    await db.refresh(token)
    return token

@router.get(
    "/environments/{environment_id}/tokens",
    response_model=list[ApiTokenResponse],
)
async def list_tokens(
    environment_id: int,
    db: AsyncSession = Depends(get_session),
    user: CurrentUser = Depends(get_current_user),
):
    result = await db.execute(
        select(ApiToken)
        .join(Environment, ApiToken.environment_id == Environment.id)
        .join(Project, Environment.project_id == Project.id)
        .where(
            Environment.id == environment_id,
            Project.user_id == user.id,
        )
        .order_by(ApiToken.id))
    tokens = result.scalars().all()
    return tokens

@router.get(
    "/environments/{environment_id}/tokens/{token_id}",
    response_model=ApiTokenResponse,
)
async def get_token(
    environment_id: int,
    token_id: int,
    db: AsyncSession = Depends(get_session),
    user: CurrentUser = Depends(get_current_user),
):
    result = await db.execute(
        select(ApiToken)
        .join(Environment, ApiToken.environment_id == Environment.id)
        .join(Project, Environment.project_id == Project.id)
        .where(
            ApiToken.id == token_id,
            Environment.id == environment_id,
            Project.user_id == user.id,
        )
    )
    token = result.scalar_one_or_none()
    if token is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Token not found",
        )
    return token

@router.delete(
    "/environments/{environment_id}/tokens/{token_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
async def delete_token(
    environment_id: int,
    token_id: int,
    db: AsyncSession = Depends(get_session),
    user: CurrentUser = Depends(get_current_user),
):
    result = await db.execute(
        select(ApiToken)
        .join(Environment, ApiToken.environment_id == Environment.id)
        .join(Project, Environment.project_id == Project.id)
        .where(
            ApiToken.id == token_id,
            Environment.id == environment_id,
            Project.user_id == user.id,
        )
    )
    token = result.scalar_one_or_none()
    if token is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Token not found",
        )
    await db.delete(token)
    await db.commit()
    return None