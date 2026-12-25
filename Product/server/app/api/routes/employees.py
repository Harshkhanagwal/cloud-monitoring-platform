from fastapi import APIRouter, HTTPException
from pymongo import ReturnDocument

from app.schemas.employee import Employee, EmployeeResponse

from app.database.connection import (
    employees_collection,
    counters_collection
)


router = APIRouter()


# Generate Employee ID
async def generate_employee_id():

    # Initialize counter if it doesn't exist
    await counters_collection.update_one(
        {"_id": "employee_id"},
        {"$setOnInsert": {"sequence_value": 999}},
        upsert=True
    )

    # Increment counter
    counter = await counters_collection.find_one_and_update(
        {"_id": "employee_id"},
        {"$inc": {"sequence_value": 1}},
        return_document=ReturnDocument.AFTER
    )

    return counter["sequence_value"]


# Serialize MongoDB document
def serialize_employee(employee):

    return {
        "id": str(employee["_id"]),
        "employee_id": employee["employee_id"],
        "name": employee["name"],
        "email": employee["email"],
        "phone": employee.get("phone"),
        "department": employee.get("department"),
        "designation": employee.get("designation"),
        "joining_date": employee["joining_date"],
        "employment_type": employee["employment_type"],
        "salary": employee["salary"],
        "status": employee["status"]
    }


# GET - Fetch all employees
@router.get("/", response_model=list[EmployeeResponse])
async def get_employees():

    employees = await employees_collection.find().to_list(length=None)

    return [
        serialize_employee(employee)
        for employee in employees
    ]


# POST - Create employee
@router.post("/", response_model=EmployeeResponse, status_code=201)
async def create_employee(employee: Employee):

    employee_data = employee.model_dump(mode="json")

    # Generate Employee ID
    employee_data["employee_id"] = await generate_employee_id()

    # Insert into MongoDB
    result = await employees_collection.insert_one(employee_data)

    # Fetch newly created employee
    new_employee = await employees_collection.find_one(
        {"_id": result.inserted_id}
    )

    return serialize_employee(new_employee)


# GET - Fetch employee by Employee ID
@router.get("/{employee_id}", response_model=EmployeeResponse)
async def get_employee(employee_id: int):

    employee = await employees_collection.find_one(
        {"employee_id": employee_id}
    )

    if not employee:
        raise HTTPException(
            status_code=404,
            detail="Employee not found"
        )

    return serialize_employee(employee)


# PUT - Update employee
@router.put("/{employee_id}", response_model=EmployeeResponse)
async def update_employee(employee_id: int, employee: Employee):

    employee_data = employee.model_dump(mode="json")

    result = await employees_collection.update_one(
        {"employee_id": employee_id},
        {"$set": employee_data}
    )

    if result.matched_count == 0:
        raise HTTPException(
            status_code=404,
            detail="Employee not found"
        )

    updated_employee = await employees_collection.find_one(
        {"employee_id": employee_id}
    )

    return serialize_employee(updated_employee)


# DELETE - Delete employee
@router.delete("/{employee_id}")
async def delete_employee(employee_id: int):

    result = await employees_collection.delete_one(
        {"employee_id": employee_id}
    )

    if result.deleted_count == 0:
        raise HTTPException(
            status_code=404,
            detail="Employee not found"
        )

    return {
        "message": "Employee deleted successfully"
    }