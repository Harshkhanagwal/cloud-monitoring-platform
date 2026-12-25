from pydantic import BaseModel, Field
from datetime import date
from typing import Literal


class Employee(BaseModel):

    # Basic Information
    name: str = Field(min_length=2, max_length=100)
    email: str
    phone: str | None = None

    # Job Information
    department: str | None = None
    designation: str | None = None
    joining_date: date

    # Employment Details
    employment_type: Literal["Full-Time", "Part-Time", "Intern"] = "Full-Time"
    salary: int = Field(gt=0)
    status: Literal["Active", "Inactive"] = "Active"


class EmployeeResponse(Employee):
    id: str
    employee_id: int