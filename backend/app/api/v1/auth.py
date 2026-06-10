"""
Auth API endpoints — register, login, profile.
"""

from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from loguru import logger
from pydantic import BaseModel, EmailStr, Field

from app.db.database import get_session, User
from app.services.auth_service import (
    hash_password,
    verify_password,
    create_access_token,
    get_current_user,
)
from app.services.scoring_service import calculate_level

router = APIRouter()


# ---- Request / Response models ----

class RegisterRequest(BaseModel):
    email: str = Field(..., min_length=5, max_length=255)
    password: str = Field(..., min_length=6, max_length=128)
    name: str = Field(default="", max_length=100)
    role: str = Field(default="student", pattern="^(student|tutor|parent)$")


class LoginRequest(BaseModel):
    email: str = Field(...)
    password: str = Field(...)


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: dict


# ---- Endpoints ----

@router.post("/register", response_model=AuthResponse)
async def register(req: RegisterRequest, db: AsyncSession = Depends(get_session)):
    """Register a new user."""
    # Check if email exists
    existing = await db.execute(select(User).where(User.email == req.email))
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=409, detail="Этот email уже зарегистрирован.")

    user = User(
        email=req.email,
        name=req.name or req.email.split("@")[0],
        hashed_password=hash_password(req.password),
        role=req.role,
    )
    db.add(user)
    await db.flush()

    token = create_access_token(user.id, user.email, user.role)
    logger.info(f"User registered: {user.email}")

    return {
        "access_token": token,
        "token_type": "bearer",
        "user": _user_to_dict(user),
    }


@router.post("/login", response_model=AuthResponse)
async def login(req: LoginRequest, db: AsyncSession = Depends(get_session)):
    """Login with email and password."""
    result = await db.execute(select(User).where(User.email == req.email))
    user = result.scalar_one_or_none()

    if not user or not verify_password(req.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Неверный email или пароль.")

    token = create_access_token(user.id, user.email, user.role)
    logger.info(f"User logged in: {user.email}")

    return {
        "access_token": token,
        "token_type": "bearer",
        "user": _user_to_dict(user),
    }


@router.get("/me")
async def get_me(user: User = Depends(get_current_user)):
    """Get current authenticated user profile."""
    return _user_to_dict(user)


def _user_to_dict(user: User) -> dict:
    return {
        "id": user.id,
        "email": user.email,
        "name": user.name,
        "role": user.role,
        "streak": user.streak,
        "longest_streak": user.longest_streak,
        "level": user.level,
        "xp": user.xp,
        "freeze_tokens": user.freeze_tokens,
        "created_at": user.created_at.isoformat() if user.created_at else None,
    }
