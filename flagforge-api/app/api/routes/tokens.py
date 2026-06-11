import hashlib
import secrets

from fastapi import Depends, APIRouter, HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.deps import CurrentUser, get_current_user
from app.database import get_session
from models import ApiToken, Project
from app.schemas import ApiTokenResponse, ApiTokenCreate, ApiTokenCreatedResponse, ApiTokenUpdate


router = APIRouter(tags=["Tokens"])


def hash_token(token: str) -> str:
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


@router.post("/projects/{project_id}/tokens", response_model=ApiTokenCreatedResponse, status_code=status.HTTP_201_CREATED)
async def create_token(
    project_id: int,
    data: ApiTokenCreate,
    db: AsyncSession = Depends(get_session),
    user: CurrentUser = Depends(get_current_user),
):
    result = await db.execute(select(Project).where(Project.id == project_id, Project.user_id == user.id))
    project = result.scalar_one_or_none()

    if project is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")

    existing_token_result = await db.execute(select(ApiToken).where(ApiToken.project_id == project.id))
    existing_token = existing_token_result.scalar_one_or_none()

    if existing_token is not None:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Project already has API token")

    raw_token = "sdk_live_" + secrets.token_urlsafe(32)
    token_hash = hash_token(raw_token)
    token_prefix = raw_token[:20]

    api_token = ApiToken(
        name=data.name,
        project_id=project.id,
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
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Token already exists")

    await db.refresh(api_token)

    return {
        "id": api_token.id,
        "name": api_token.name,
        "project_id": api_token.project_id,
        "plain_token": raw_token,
        "token_prefix": api_token.token_prefix,
        "is_active": api_token.is_active,
        "created_at": api_token.created_at,
        "last_used_at": api_token.last_used_at,
    }


@router.get("/projects/{project_id}/tokens", response_model=list[ApiTokenResponse])
async def list_tokens(
    project_id: int,
    db: AsyncSession = Depends(get_session),
    user: CurrentUser = Depends(get_current_user),
):
    result = await db.execute(
        select(ApiToken)
        .join(Project, ApiToken.project_id == Project.id)
        .where(ApiToken.project_id == project_id, Project.user_id == user.id)
        .order_by(ApiToken.id)
    )

    return result.scalars().all()


@router.get("/projects/{project_id}/tokens/{token_id}", response_model=ApiTokenResponse)
async def get_token(
    project_id: int,
    token_id: int,
    db: AsyncSession = Depends(get_session),
    user: CurrentUser = Depends(get_current_user),
):
    result = await db.execute(
        select(ApiToken)
        .join(Project, ApiToken.project_id == Project.id)
        .where(ApiToken.id == token_id, ApiToken.project_id == project_id, Project.user_id == user.id)
    )

    token = result.scalar_one_or_none()

    if token is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Token not found")

    return token


@router.patch("/projects/{project_id}/tokens/{token_id}", response_model=ApiTokenResponse)
async def update_token(
    project_id: int,
    token_id: int,
    data: ApiTokenUpdate,
    db: AsyncSession = Depends(get_session),
    user: CurrentUser = Depends(get_current_user),
):
    result = await db.execute(
        select(ApiToken)
        .join(Project, ApiToken.project_id == Project.id)
        .where(ApiToken.id == token_id, ApiToken.project_id == project_id, Project.user_id == user.id)
    )

    token = result.scalar_one_or_none()

    if token is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Token not found")

    if data.name is not None:
        token.name = data.name

    if data.is_active is not None:
        token.is_active = data.is_active

    try:
        await db.commit()
    except IntegrityError:
        await db.rollback()
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Token with this name already exists")

    await db.refresh(token)

    return token


@router.delete("/projects/{project_id}/tokens/{token_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_token(
    project_id: int,
    token_id: int,
    db: AsyncSession = Depends(get_session),
    user: CurrentUser = Depends(get_current_user),
):
    result = await db.execute(
        select(ApiToken)
        .join(Project, ApiToken.project_id == Project.id)
        .where(ApiToken.id == token_id, ApiToken.project_id == project_id, Project.user_id == user.id)
    )

    token = result.scalar_one_or_none()

    if token is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Token not found")

    await db.delete(token)
    await db.commit()

    return None