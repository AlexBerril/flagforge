from fastapi import Depends, APIRouter, HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.deps import CurrentUser, get_current_user
from app.database import get_session
from models import Environment, ParameterDefinition, ParameterValue, Project
from app.schemas import ParameterCreate, ParameterUpdate, ParameterValueUpdate, ParameterResponse, ParameterDefinitionResponse


router = APIRouter(tags=["parameters"])


def normalize_value(parameter_type: str, value):
    normalized_type = parameter_type.lower().strip()
    if normalized_type == "int":
        return int(value)
    if normalized_type == "float":
        return float(value)
    if normalized_type in ("bool", "boolean"):
        if isinstance(value, bool):
            return value
        if isinstance(value, str):
            return value.lower().strip() in ("true", "1", "yes", "on")
        return bool(value)
    if normalized_type == "string":
        return str(value)
    return value


def build_parameter_response(parameter: ParameterDefinition, value: ParameterValue, environment_id: int) -> dict:
    return {
        "id": parameter.id,
        "project_id": parameter.project_id,
        "environment_id": environment_id,
        "key": parameter.key,
        "type": parameter.type,
        "value": value.value,
        "description": parameter.description,
        "is_active": parameter.is_active,
        "created_at": parameter.created_at,
        "updated_at": value.updated_at,
    }


@router.post("/projects/{project_id}/parameters", response_model=ParameterDefinitionResponse, status_code=status.HTTP_201_CREATED)
async def create_parameter(
    project_id: int,
    data: ParameterCreate,
    db: AsyncSession = Depends(get_session),
    user: CurrentUser = Depends(get_current_user),
):
    project_result = await db.execute(select(Project).where(Project.id == project_id, Project.user_id == user.id))
    project = project_result.scalar_one_or_none()
    if project is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")
    environments_result = await db.execute(select(Environment).where(Environment.project_id == project_id).order_by(Environment.id))
    environments = environments_result.scalars().all()
    if not environments:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Create environment first")
    parameter = ParameterDefinition(
        project_id=project_id,
        key=data.key,
        type=data.type,
        description=data.description,
        is_active=data.is_active,
    )
    db.add(parameter)
    try:
        await db.flush()
        normalized_value = normalize_value(data.type, data.value)
        for environment in environments:
            db.add(ParameterValue(parameter_id=parameter.id, environment_id=environment.id, value=normalized_value))
        await db.commit()
    except IntegrityError:
        await db.rollback()
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Parameter with this key already exists")
    except (TypeError, ValueError):
        await db.rollback()
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=f"Invalid value for type {data.type}")
    await db.refresh(parameter)
    return parameter


@router.get("/environments/{environment_id}/parameters", response_model=list[ParameterResponse])
async def get_parameters(
    environment_id: int,
    db: AsyncSession = Depends(get_session),
    user: CurrentUser = Depends(get_current_user),
):
    environment_result = await db.execute(
        select(Environment)
        .join(Project, Environment.project_id == Project.id)
        .where(Environment.id == environment_id, Project.user_id == user.id)
    )
    environment = environment_result.scalar_one_or_none()
    if environment is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Environment not found")
    result = await db.execute(
        select(ParameterDefinition, ParameterValue)
        .join(ParameterValue, ParameterValue.parameter_id == ParameterDefinition.id)
        .where(ParameterDefinition.project_id == environment.project_id, ParameterValue.environment_id == environment_id)
        .order_by(ParameterDefinition.id)
    )
    return [build_parameter_response(parameter, value, environment_id) for parameter, value in result.all()]


@router.get("/environments/{environment_id}/parameters/{parameter_id}", response_model=ParameterResponse)
async def get_parameter(
    environment_id: int,
    parameter_id: int,
    db: AsyncSession = Depends(get_session),
    user: CurrentUser = Depends(get_current_user),
):
    environment_result = await db.execute(
        select(Environment)
        .join(Project, Environment.project_id == Project.id)
        .where(Environment.id == environment_id, Project.user_id == user.id)
    )
    environment = environment_result.scalar_one_or_none()
    if environment is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Environment not found")
    result = await db.execute(
        select(ParameterDefinition, ParameterValue)
        .join(ParameterValue, ParameterValue.parameter_id == ParameterDefinition.id)
        .where(
            ParameterDefinition.id == parameter_id,
            ParameterDefinition.project_id == environment.project_id,
            ParameterValue.environment_id == environment_id,
        )
    )
    row = result.one_or_none()
    if row is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Parameter not found")
    parameter, value = row
    return build_parameter_response(parameter, value, environment_id)


@router.patch("/projects/{project_id}/parameters/{parameter_id}", response_model=ParameterDefinitionResponse)
async def update_parameter(
    project_id: int,
    parameter_id: int,
    data: ParameterUpdate,
    db: AsyncSession = Depends(get_session),
    user: CurrentUser = Depends(get_current_user),
):
    result = await db.execute(
        select(ParameterDefinition)
        .join(Project, ParameterDefinition.project_id == Project.id)
        .where(ParameterDefinition.id == parameter_id, ParameterDefinition.project_id == project_id, Project.user_id == user.id)
    )
    parameter = result.scalar_one_or_none()
    if parameter is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Parameter not found")
    update_data = data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(parameter, field, value)
    try:
        await db.commit()
    except IntegrityError:
        await db.rollback()
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Parameter with this key already exists")
    await db.refresh(parameter)
    return parameter


@router.patch("/environments/{environment_id}/parameters/{parameter_id}/value", response_model=ParameterResponse)
async def update_parameter_value(
    environment_id: int,
    parameter_id: int,
    data: ParameterValueUpdate,
    db: AsyncSession = Depends(get_session),
    user: CurrentUser = Depends(get_current_user),
):
    environment_result = await db.execute(
        select(Environment)
        .join(Project, Environment.project_id == Project.id)
        .where(Environment.id == environment_id, Project.user_id == user.id)
    )
    environment = environment_result.scalar_one_or_none()
    if environment is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Environment not found")
    result = await db.execute(
        select(ParameterDefinition, ParameterValue)
        .join(ParameterValue, ParameterValue.parameter_id == ParameterDefinition.id)
        .where(
            ParameterDefinition.id == parameter_id,
            ParameterDefinition.project_id == environment.project_id,
            ParameterValue.environment_id == environment_id,
        )
    )
    row = result.one_or_none()
    if row is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Parameter not found")
    parameter, parameter_value = row
    try:
        parameter_value.value = normalize_value(parameter.type, data.value)
        await db.commit()
    except (TypeError, ValueError):
        await db.rollback()
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=f"Invalid value for type {parameter.type}")
    await db.refresh(parameter)
    await db.refresh(parameter_value)
    return build_parameter_response(parameter, parameter_value, environment_id)


@router.delete("/projects/{project_id}/parameters/{parameter_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_parameter(
    project_id: int,
    parameter_id: int,
    db: AsyncSession = Depends(get_session),
    user: CurrentUser = Depends(get_current_user),
):
    result = await db.execute(
        select(ParameterDefinition)
        .join(Project, ParameterDefinition.project_id == Project.id)
        .where(ParameterDefinition.id == parameter_id, ParameterDefinition.project_id == project_id, Project.user_id == user.id)
    )
    parameter = result.scalar_one_or_none()
    if parameter is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Parameter not found")
    await db.delete(parameter)
    await db.commit()
    return None