from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_session
from models import User
from app.schemas import TokenResponse, UserCreate, UserResponse, ForgotPasswordRequest, ResetPasswordRequest
from app.security import create_access_token, decode_access_token, hash_password, verify_password
from app.email_service import send_verify_email, send_password_reset_email
from app.security import create_email_token, verify_email_token


router = APIRouter(
    tags=["auth"],
    prefix="/auth",
)

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")

@router.post("/register",
             response_model=UserResponse,
             status_code=status.HTTP_201_CREATED,
             )
async def register(payload: UserCreate,session: AsyncSession = Depends(get_session),):
    result = await session.execute(select(User).where(User.email == payload.email))
    existing_user = result.scalar_one_or_none()
    if existing_user is not None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User with this email already exists.",
        )
    user = User(email=payload.email,hashed_password=hash_password(payload.password),is_active=True,is_verified=False,)
    session.add(user)
    await session.commit()
    await session.refresh(user)
    token = create_email_token(email=user.email,purpose="verify_email",minutes=60,)
    try:
        send_verify_email(user.email, token)
    except Exception as error:
        print("Failed to send verification email:", error)
    return user

@router.post(
    "/login",
    response_model=TokenResponse,
)
async def login(
    form_data: Annotated[OAuth2PasswordRequestForm, Depends()],
    session: AsyncSession = Depends(get_session),
):
    result = await session.execute(
        select(User).where(User.email == form_data.username)
    )
    user = result.scalar_one_or_none()
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )
    if not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )
    if not user.is_verified:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Email is not verified",
        )
    access_token = create_access_token(subject=str(user.id))
    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
    )


async def get_current_user(
    token: Annotated[str, Depends(oauth2_scheme)],
    session: AsyncSession = Depends(get_session),
) -> User:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = decode_access_token(token)
    except ValueError:
        raise credentials_exception
    user_id = payload.get("sub")
    if user_id is None:
        raise credentials_exception
    result = await session.execute(
        select(User).where(User.id == int(user_id))
    )
    user = result.scalar_one_or_none()
    if user is None:
        raise credentials_exception
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Inactive user",
        )
    return user


@router.get("/me",response_model=UserResponse,)
async def get_me(
    current_user: Annotated[User, Depends(get_current_user)],
):
    return current_user

@router.get("/verify-email")
async def verify_email(
    token: str,
    session: AsyncSession = Depends(get_session),
):
    try:
        email = verify_email_token(token=token,expected_purpose="verify_email",)
    except ValueError:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST,detail="Invalid or expired token", )
    result = await session.execute( select(User).where(User.email == email))
    user = result.scalar_one_or_none()
    if user is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND,detail="User not found",)
    user.is_verified = True
    await session.commit()
    return {"message": "Email verified"}

@router.post("/forgot-password")
async def forgot_password(
    payload: ForgotPasswordRequest,
    session: AsyncSession = Depends(get_session),
):
    result = await session.execute(select(User).where(User.email == payload.email))
    user = result.scalar_one_or_none()
    if user is None:
        return {"message": "If account exists, reset email has been sent"}
    token = create_email_token(email=user.email, purpose="reset_password", minutes=30,)
    send_password_reset_email(user.email, token)
    return {"message": "If account exists, reset email has been sent"}

@router.post("/reset-password")
async def reset_password(
    payload: ResetPasswordRequest,
    session: AsyncSession = Depends(get_session),
):
    try:
        email = verify_email_token(token=payload.token, expected_purpose="reset_password",)
    except ValueError:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid or expired token",)
    result = await session.execute(select(User).where(User.email == email))
    user = result.scalar_one_or_none()
    if user is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found",)
    user.hashed_password = hash_password(payload.new_password)
    await session.commit()
    return {"message": "Password has been reset"}