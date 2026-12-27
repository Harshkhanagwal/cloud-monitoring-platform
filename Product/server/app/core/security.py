
import os
import secrets
import hashlib
from datetime import datetime, timedelta, timezone

import jwt

from pwdlib import PasswordHash


password_hash = PasswordHash.recommended()


# --------------------
# Password Management
# --------------------

def hash_password(password: str) -> str:
    return password_hash.hash(password)


def verify_password(
    plain_password: str,
    hashed_password: str
) -> bool:
    return password_hash.verify(
        plain_password,
        hashed_password
    )


# --------------------
# Activation Token
# --------------------

def generate_activation_token() -> str:
    return secrets.token_urlsafe(32)


def hash_activation_token(token: str) -> str:
    return hashlib.sha256(
        token.encode()
    ).hexdigest()


# --------------------
# JWT Access Tokens
# --------------------

def _get_jwt_configuration() -> tuple[str, str]:
    secret = os.getenv("JWT_SECRET_KEY")
    if not secret:
        raise RuntimeError("JWT_SECRET_KEY is not configured")

    algorithm = os.getenv("JWT_ALGORITHM", "HS256")
    return secret, algorithm


def create_access_token(
    user_id: str,
    employee_id: int,
    role: str
) -> str:
    secret, algorithm = _get_jwt_configuration()
    expires_minutes = int(os.getenv("JWT_ACCESS_TOKEN_EXPIRE_MINUTES", "30"))
    expires_at = datetime.now(timezone.utc) + timedelta(minutes=expires_minutes)

    payload = {
        "sub": user_id,
        "employee_id": employee_id,
        "role": role,
        "exp": expires_at,
    }
    return jwt.encode(payload, secret, algorithm=algorithm)


def decode_access_token(token: str) -> dict:
    secret, algorithm = _get_jwt_configuration()
    return jwt.decode(
        token,
        secret,
        algorithms=[algorithm],
        options={"require": ["exp", "sub"]},
    )
