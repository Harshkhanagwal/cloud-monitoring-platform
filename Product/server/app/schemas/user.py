
from pydantic import BaseModel, Field


class User(BaseModel):
    employee_id: int
    email: str
    password_hash: str | None = None
    role: str = "employee"
    is_active: bool = False
    activation_token_hash: str | None = None


class ActivateAccount(BaseModel):
    token: str
    password: str = Field(min_length=8)


class LoginRequest(BaseModel):
    email: str
    password: str


class LoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class CurrentUserResponse(BaseModel):
    employee_id: int
    email: str
    role: str
    is_active: bool
