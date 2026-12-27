from contextlib import asynccontextmanager
from fastapi import FastAPI
from app.api.routes import auth

from app.database.connection import (
    connect_to_mongodb,
    close_mongodb_connection
)

from app.api.routes import employees, leaves


@asynccontextmanager
async def lifespan(app: FastAPI):
    await connect_to_mongodb()
    yield
    await close_mongodb_connection()


app = FastAPI(lifespan=lifespan)


# Register employee routes
app.include_router(
    employees.router,
    prefix="/employees",
    tags=["Employees"]
)

app.include_router(
    leaves.router,
    prefix="/leaves",
    tags=["Leaves"]
)

app.include_router(
    auth.router,
    prefix="/auth",
    tags=["Authentication"]
)


@app.get("/")
def home():
    return {"message": "HR Management API is running"}
