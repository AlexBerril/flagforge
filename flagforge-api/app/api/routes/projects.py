from fastapi import Depends, APIRouter, HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.deps import CurrentUser, get_current_user
from app.database import get_session
from models import Project
from app.schemas import ProjectCreate, ProjectUpdate, ProjectResponse

router = APIRouter(prefix="/projects", tags=["projects"])

@router.post("", response_model=ProjectResponse, status_code=status.HTTP_201_CREATED,)
async def create_project(
        data:ProjectCreate,
        db: AsyncSession = Depends(get_session),
        user: CurrentUser = Depends(get_current_user),
):
    project = Project(user_id=user.id, name=data.name, description=data.description)
    db.add(project)
    try:
        await db.commit()
    except IntegrityError:
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Project already exists",
        )
    await db.refresh(project)
    return project

@router.get("/{project_id}", response_model=ProjectResponse,)
async def get_project(
        project_id: int,
        db: AsyncSession = Depends(get_session),
        user: CurrentUser = Depends(get_current_user)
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
    return project

@router.get("", response_model=list[ProjectResponse])
async def get_projects(
        db: AsyncSession = Depends(get_session),
        user: CurrentUser = Depends(get_current_user),
):
    result = await db.execute(
        select(Project)
        .where(Project.user_id == user.id)
        .order_by(Project.id)
    )

    projects = result.scalars().all()

    return projects

@router.patch("/{project_id}", response_model=ProjectResponse,)
async def update_project(
        project_id: int,
        data: ProjectUpdate,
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
    update_data = data.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(project, field, value)

    try:
        await db.commit()
    except IntegrityError:
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Project already exists",
        )
    await db.refresh(project)
    return project

@router.delete("/{project_id}", status_code=status.HTTP_200_OK,)
async def delete_project(
        project_id: int,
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
    await db.delete(project)
    await db.commit()

    return {
        "detail": "Project deleted",
        "project_id": project_id,
    }
