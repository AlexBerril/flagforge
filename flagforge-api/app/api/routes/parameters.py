from fastapi import Depends, APIRouter, HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List

from app.deps import CurrentUser, get_current_user
from app.database import get_session
from models import Parameter, Environment, Project
from app.schemas import ParameterCreate, ParameterUpdate, ParameterResponse

router = APIRouter(tags=["parameters"])

@router.post(
    "/environments/{environment_id}/parameters",
    response_model=ParameterResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_parameter(
    environment_id: int,
    data: ParameterCreate,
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

    parameter = Parameter(
        environment_id=environment_id,
        key=data.key,
        type=data.type,
        value=data.value,
        is_active=data.is_active,
    )

    db.add(parameter)
    await db.commit()
    await db.refresh(parameter)

    return parameter

@router.get("/environments/{environment_id}/parameters/{parameter_id}", response_model=ParameterResponse, )
async def get_parameter(
        environment_id: int,
        parameter_id: int,
        db: AsyncSession = Depends(get_session),
        user: CurrentUser = Depends(get_current_user),
):
    result = await db.execute(
        select(Parameter)
        .join(Environment, Environment.id == Parameter.environment_id)
        .join(Project, Environment.project_id == Project.id)
        .where(Parameter.id ==  parameter_id,
               Parameter.environment_id == environment_id,
               Project.user_id == user.id,)
    )
    parameter = result.scalar_one_or_none()
    if parameter is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Parameter not found",
        )
    return parameter

@router.get(
    "/environments/{environment_id}/parameters",
    response_model=list[ParameterResponse],
)
async def get_parameters(
        environment_id: int,
        db: AsyncSession = Depends(get_session),
        user: CurrentUser = Depends(get_current_user),
):
    result = await db.execute(
        select(Parameter)
        .join(Environment, Environment.id == Parameter.environment_id)
        .join(Project, Environment.project_id == Project.id)
        .where(Environment.id == environment_id,
               Project.user_id == user.id, )
    )
    parameters = result.scalars().all()
    return parameters

@router.patch(
    "/environments/{environment_id}/parameters/{parameter_id}",
    response_model=ParameterResponse,
)
async def update_parameter(
    environment_id: int,
    parameter_id: int,
    data: ParameterUpdate,
    db: AsyncSession = Depends(get_session),
    user: CurrentUser = Depends(get_current_user),
):
    result = await db.execute(
        select(Parameter)
        .join(Environment, Environment.id == Parameter.environment_id)
        .join(Project, Environment.project_id == Project.id)
        .where(
            Parameter.id == parameter_id,
            Parameter.environment_id == environment_id,
            Project.user_id == user.id,
        )
    )
    parameter = result.scalar_one_or_none()
    if parameter is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Parameter not found",
        )
    update_data = data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(parameter, field, value)
    try:
        await db.commit()
    except IntegrityError:
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Parameter with this key already exists",
        )
    await db.refresh(parameter)
    return parameter

@router.delete(
    "/environments/{environment_id}/parameters/{parameter_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
async def delete_parameter(
    environment_id: int,
    parameter_id: int,
    db: AsyncSession = Depends(get_session),
    user: CurrentUser = Depends(get_current_user),
):
    result = await db.execute(
        select(Parameter)
        .join(Environment, Environment.id == Parameter.environment_id)
        .join(Project, Environment.project_id == Project.id)
        .where(
            Parameter.id == parameter_id,
            Parameter.environment_id == environment_id,
            Project.user_id == user.id,
        )
    )
    parameter = result.scalar_one_or_none()
    if parameter is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Parameter not found",
        )
    await db.delete(parameter)
    await db.commit()
    return None