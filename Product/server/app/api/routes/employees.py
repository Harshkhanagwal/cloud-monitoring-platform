from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException
from pymongo.errors import DuplicateKeyError
from pymongo import ReturnDocument

from app.database.connection import (
    employees_collection,
    users_collection,
    counters_collection
)
from app.core.security import (
    generate_activation_token,
    hash_activation_token
)
from app.core.dependencies import require_roles

from app.schemas.employee import (
    Employee,
    EmployeeUpdate,
    EmployeeResponse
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
@router.get(
    "/",
    response_model=list[EmployeeResponse],
    dependencies=[Depends(require_roles("hr", "admin"))],
)
async def get_employees():

    employees = await employees_collection.find().to_list(length=None)

    return [
        serialize_employee(employee)
        for employee in employees
    ]


# POST - Create employee
@router.post(
    "/",
    response_model=EmployeeResponse,
    status_code=201,
    dependencies=[Depends(require_roles("hr"))],
)
async def create_employee(employee: Employee):

    employee_data = employee.model_dump(mode="json")

    # Generate Employee ID
    employee_data["employee_id"] = await generate_employee_id()

    activation_token = generate_activation_token()
    user_data = {
        "employee_id": employee_data["employee_id"],
        "email": employee_data["email"],
        "role": "employee",
        "is_active": False,
        "activation_token_hash": hash_activation_token(activation_token),
        "activation_expires_at": datetime.now(timezone.utc) + timedelta(hours=24),
    }

    try:
        user_result = await users_collection.insert_one(user_data)
    except DuplicateKeyError as exc:
        raise HTTPException(
            status_code=409,
            detail="A user account with this email already exists",
        ) from exc

    try:
        result = await employees_collection.insert_one(employee_data)
    except Exception:
        # The user must not remain without its linked employee record.
        await users_collection.delete_one({"_id": user_result.inserted_id})
        raise

    # Fetch newly created employee
    new_employee = await employees_collection.find_one(
        {"_id": result.inserted_id}
    )

    activation_url = f"http://localhost:5173/activate?token={activation_token}"

    print("\nEmployee account created successfully!")
    print("Employee ID:", employee_data["employee_id"])
    print("Activation URL:", activation_url, "\n")

    return serialize_employee(new_employee)


# GET - Fetch employee by Employee ID
@router.get(
    "/{employee_id}",
    response_model=EmployeeResponse,
    dependencies=[Depends(require_roles("hr", "admin"))],
)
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
@router.put(
    "/{employee_id}",
    response_model=EmployeeResponse,
    dependencies=[Depends(require_roles("hr", "admin"))],
)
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
@router.delete(
    "/{employee_id}",
    dependencies=[Depends(require_roles("admin"))],
)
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


@router.patch(
    "/{employee_id}",
    response_model=EmployeeResponse,
    dependencies=[Depends(require_roles("hr", "admin"))],
)
async def patch_employee(employee_id: int, employee: EmployeeUpdate):

    employee_data = employee.model_dump(
        exclude_unset=True,
        mode="json"
    )

    if not employee_data:
        raise HTTPException(
            status_code=400,
            detail="No fields provided for update"
        )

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
