from fastapi import APIRouter

router = APIRouter()

@router.get("/")
def get_employees():
    return {"Message" : "fetching all emp."}

g
@router.post("/")
def create_employee(employee: dict = Body(...)):
    return {
        "message": "Employee received successfully",
        "employee": employee
    }
@router.get("/{employee_id}")
def get_employee(employee_id: int):
    return {"message": f"Fetching employee {employee_id}"}


@router.put("/{employee_id}")
def update_employee(employee_id: int):
    return {"message": f"Updating employee {employee_id}"}


@router.delete("/{employee_id}")
def delete_employee(employee_id: int):
    return {"message": f"Deleting employee {employee_id}"}