from fastapi import Depends, APIRouter, HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.deps import CurrentUser, get_current_user
from app.database import get_session
from models import Environment, Project
from app.schemas import EnvironmentCreate, EnvironmentUpdate, EnvironmentResponse

router = APIRouter(tags=["Environments"])

@router.post(
    "/projects/{project_id}/environments",
             response_model=EnvironmentResponse,
             status_code=status.HTTP_201_CREATED
)
async def create_environment(
        project_id: int,
        data: EnvironmentCreate,
        db: AsyncSession = Depends(get_session),
        user: CurrentUser = Depends(get_current_user),
):
    result = await db.execute(
        select(Project).where(Project.id == project_id, Project.user_id == user.id,)
    )
    project = result.scalar_one_or_none()
    if project is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found",
        )
    environment = Environment(
        project_id=project_id,
        name=data.name,
    )

    db.add(environment)
    try:
        await db.commit()
    except IntegrityError:
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Environment already exists",
        )

    await db.refresh(environment)
    return environment

@router.get("/projects/{project_id}/environments/{environment_id}", response_model=EnvironmentResponse)
async def get_environment(
        project_id: int,
        environment_id: int,
        db: AsyncSession = Depends(get_session),
        user: CurrentUser = Depends(get_current_user),
):
    result = await db.execute(
        select(Environment)
        .join(Project, Environment.project_id == Project.id)
        .where(Project.id == project_id, Environment.id == environment_id, Project.user_id == user.id,)
    )
    environment = result.scalar_one_or_none()
    if environment is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Environment not found",
        )
    return environment

@router.get(
    "/projects/{project_id}/environments",
    response_model=list[EnvironmentResponse],
)
async def get_environments(
        project_id: int,
        db: AsyncSession = Depends(get_session),
        user: CurrentUser = Depends(get_current_user),
):
    result = await db.execute(
        select(Environment)
        .join(Project, Environment.project_id == Project.id)
        .where(
            Project.id == project_id,
            Project.user_id == user.id,
        )
        .order_by(Environment.id)
    )

    environments = result.scalars().all()

    return environments

@router.patch("/projects/{project_id}/environments/{environment_id}", response_model=EnvironmentResponse)
async def update_environment(
        project_id: int,
        environment_id: int,
        data: EnvironmentUpdate,
        db: AsyncSession = Depends(get_session),
        user: CurrentUser = Depends(get_current_user),
):
    result = await db.execute(
        select(Environment)
        .join(Project, Environment.project_id == Project.id)
        .where(Project.id == project_id, Environment.id == environment_id, Project.user_id == user.id, )
    )
    environment = result.scalar_one_or_none()
    if environment is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Environment not found",
        )
    updated_data = data.model_dump(exclude_unset=True)

    for field, value in updated_data.items():
        setattr(environment, field, value)
    try:
        await db.commit()
    except IntegrityError:
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Environment already exists",
        )
    await db.refresh(environment)
    return environment

@router.delete("/projects/{project_id}/environments/{environment_id}", status_code=status.HTTP_204_NO_CONTENT,)
async def delete_environment(
        project_id: int,
        environment_id: int,
        db: AsyncSession = Depends(get_session),
        user: CurrentUser = Depends(get_current_user),
):
    result = await db.execute(
        select(Environment)
        .join(Project, Environment.project_id == Project.id)
        .where(Project.id == project_id, Environment.id == environment_id, Project.user_id == user.id, )
    )
    environment = result.scalar_one_or_none()
    if environment is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Environment not found",
        )
    await db.delete(environment)
    await db.commit()
    return {
        "detail": "Environment deleted",
        "environment_id": environment_id,
    }

