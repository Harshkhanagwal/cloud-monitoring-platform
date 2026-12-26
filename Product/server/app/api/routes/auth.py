
from fastapi import APIRouter, Depends, HTTPException
from datetime import datetime, timezone

from app.database.connection import users_collection

from app.schemas.user import (
    ActivateAccount,
    CurrentUserResponse,
    LoginRequest,
    LoginResponse,
)
from app.core.dependencies import get_current_user

from app.core.security import (
    hash_password,
    hash_activation_token,
    verify_password,
    create_access_token,
)


router = APIRouter()


# --------------------
# POST - Login
# --------------------

@router.post("/login", response_model=LoginResponse)
async def login(data: LoginRequest):
    user = await users_collection.find_one({"email": data.email})

    if not user:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password",
        )

    if not user.get("is_active", False):
        raise HTTPException(
            status_code=403,
            detail="Account is not active",
        )

    stored_password_hash = user.get("password_hash")
    if not isinstance(stored_password_hash, str) or not verify_password(
        data.password,
        stored_password_hash,
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password",
        )

    access_token = create_access_token(
        user_id=str(user["_id"]),
        employee_id=user["employee_id"],
        role=user.get("role", "employee"),
    )
    return LoginResponse(access_token=access_token)


@router.get("/me", response_model=CurrentUserResponse)
async def get_me(user: dict = Depends(get_current_user)):
    return {
        "employee_id": user["employee_id"],
        "email": user["email"],
        "role": user.get("role", "employee"),
        "is_active": user.get("is_active", False),
    }


# --------------------
# POST - Activate Account
# --------------------

@router.post("/activate")
async def activate_account(data: ActivateAccount):

    # Hash the received activation token
    token_hash = hash_activation_token(data.token)

    # Find user using activation token
    user = await users_collection.find_one({
        "activation_token_hash": token_hash
    })

    if not user:
        raise HTTPException(
            status_code=400,
            detail="Invalid activation token"
        )

    # Check whether account is already active
    if user["is_active"]:
        raise HTTPException(
            status_code=400,
            detail="Account is already activated"
        )

    # Check token expiry
    expiry = user["activation_expires_at"]

    # PyMongo may return a naive datetime representing UTC
    if expiry.tzinfo is None:
        expiry = expiry.replace(tzinfo=timezone.utc)

    if datetime.now(timezone.utc) > expiry:
        raise HTTPException(
            status_code=400,
            detail="Activation link has expired"
        )

    # Hash Rahul's new password
    password_hash = hash_password(data.password)

    # Activate account
    await users_collection.update_one(
        {"_id": user["_id"]},
        {
            "$set": {
                "password_hash": password_hash,
                "is_active": True
            },
            "$unset": {
                "activation_token_hash": "",
                "activation_expires_at": ""
            }
        }
    )

    return {
        "message": "Account activated successfully. You can now log in."
    }
