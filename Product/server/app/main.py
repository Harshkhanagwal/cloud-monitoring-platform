
from fastapi import FastAPI
from app.api.routes import employees

app = FastAPI()

app.include_router(
    employees.router,
    prefix="/employees",
    tags=["Employees"]
)


@app.get("/")
def home():
    return {"message": "HR Management API"}
