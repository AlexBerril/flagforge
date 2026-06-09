from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict, EmailStr


JsonValue = dict[str, Any] | list[Any] | str | int | float | bool


'''
User
'''
class UserCreate(BaseModel):
    email: EmailStr
    password: str


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    email: EmailStr
    is_active: bool


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


'''
Project
'''
class ProjectCreate(BaseModel):
    name: str
    description: str | None = None


class ProjectUpdate(BaseModel):
    name: str | None = None
    description: str | None = None


class ProjectResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    name: str
    description: str | None
    created_at: datetime
    updated_at: datetime


'''
Environments
'''
class EnvironmentCreate(BaseModel):
    name: str


class EnvironmentUpdate(BaseModel):
    name: str | None = None


class EnvironmentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    project_id: int
    name: str
    created_at: datetime
    updated_at: datetime


'''
token
'''
class ApiTokenCreate(BaseModel):
    name: str


class ApiTokenResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    environment_id: int
    token_prefix: str
    is_active: bool
    created_at: datetime
    last_used_at: datetime | None = None


class ApiTokenUpdate(BaseModel):
    name: str | None = None
    is_active: bool | None = None


class ApiTokenCreatedResponse(BaseModel):
    id: int
    name: str
    environment_id: int
    plain_token: str
    token_prefix: str
    is_active: bool
    created_at: datetime
    last_used_at: datetime | None = None


'''
parameter
'''
class ParameterCreate(BaseModel):
    key: str
    type: str
    value: JsonValue
    description: str | None = None
    is_active: bool = True


class ParameterUpdate(BaseModel):
    key: str | None = None
    type: str | None = None
    description: str | None = None
    is_active: bool | None = None


class ParameterValueUpdate(BaseModel):
    value: JsonValue


class ParameterResponse(BaseModel):
    id: int
    project_id: int
    environment_id: int

    key: str
    type: str
    value: JsonValue

    description: str | None = None
    is_active: bool

    created_at: datetime
    updated_at: datetime


class ParameterDefinitionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    project_id: int
    key: str
    type: str
    description: str | None = None
    is_active: bool
    created_at: datetime
    updated_at: datetime


'''
email
'''
class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str