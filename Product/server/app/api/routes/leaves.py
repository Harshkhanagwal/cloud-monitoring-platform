from datetime import datetime, timezone

from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException

from app.core.dependencies import get_current_user, require_roles
from app.database.connection import leave_requests_collection
from app.schemas.leave import LeaveCreate, LeaveResponse, LeaveReview


router = APIRouter()


def serialize_leave(leave: dict) -> dict:
    reviewed_by = leave.get("reviewed_by")
    return {
        "id": str(leave["_id"]),
        "employee_id": leave["employee_id"],
        "leave_type": leave["leave_type"],
        "start_date": leave["start_date"],
        "end_date": leave["end_date"],
        "total_days": leave["total_days"],
        "reason": leave["reason"],
        "status": leave["status"],
        "reviewed_by": str(reviewed_by) if reviewed_by else None,
        "review_note": leave.get("review_note"),
        "reviewed_at": leave.get("reviewed_at"),
        "created_at": leave["created_at"],
    }


def parse_request_id(request_id: str) -> ObjectId:
    if not ObjectId.is_valid(request_id):
        raise HTTPException(
            status_code=400,
            detail="Invalid leave request ID",
        )
    return ObjectId(request_id)


@router.post(
    "/",
    response_model=LeaveResponse,
    status_code=201,
)
async def create_leave_request(
    leave: LeaveCreate,
    current_user: dict = Depends(get_current_user),
):
    start_date = leave.start_date.isoformat()
    end_date = leave.end_date.isoformat()

    overlap = await leave_requests_collection.find_one({
        "employee_id": current_user["employee_id"],
        "status": {"$in": ["Pending", "Approved"]},
        "start_date": {"$lte": end_date},
        "end_date": {"$gte": start_date},
    })
    if overlap:
        raise HTTPException(
            status_code=409,
            detail="Leave dates overlap an existing pending or approved request",
        )

    leave_document = {
        "employee_id": current_user["employee_id"],
        "leave_type": leave.leave_type,
        "start_date": start_date,
        "end_date": end_date,
        "total_days": (leave.end_date - leave.start_date).days + 1,
        "reason": leave.reason,
        "status": "Pending",
        "reviewed_by": None,
        "review_note": None,
        "reviewed_at": None,
        "created_at": datetime.now(timezone.utc),
    }

    result = await leave_requests_collection.insert_one(leave_document)
    leave_document["_id"] = result.inserted_id
    return serialize_leave(leave_document)


@router.get("/my", response_model=list[LeaveResponse])
async def get_my_leave_requests(
    current_user: dict = Depends(get_current_user),
):
    requests = await leave_requests_collection.find(
        {"employee_id": current_user["employee_id"]}
    ).sort("created_at", -1).to_list(length=None)

    return [serialize_leave(request) for request in requests]


@router.get(
    "/",
    response_model=list[LeaveResponse],
    dependencies=[Depends(require_roles("hr", "admin"))],
)
async def get_all_leave_requests():
    requests = await leave_requests_collection.find().sort(
        "created_at", -1
    ).to_list(length=None)

    return [serialize_leave(request) for request in requests]


async def review_leave_request(
    request_id: str,
    reviewer: dict,
    status: str,
    review_note: str | None,
):
    leave_id = parse_request_id(request_id)
    if review_note is not None:
        review_note = review_note.strip() or None

    result = await leave_requests_collection.update_one(
        {"_id": leave_id, "status": "Pending"},
        {
            "$set": {
                "status": status,
                "reviewed_by": reviewer["_id"],
                "review_note": review_note,
                "reviewed_at": datetime.now(timezone.utc),
            }
        },
    )

    if result.matched_count == 0:
        existing = await leave_requests_collection.find_one({"_id": leave_id})
        if not existing:
            raise HTTPException(
                status_code=404,
                detail="Leave request not found",
            )
        raise HTTPException(
            status_code=409,
            detail="Only pending leave requests can be reviewed",
        )

    updated_leave = await leave_requests_collection.find_one({"_id": leave_id})
    return serialize_leave(updated_leave)


@router.patch(
    "/{request_id}/approve",
    response_model=LeaveResponse,
)
async def approve_leave_request(
    request_id: str,
    review: LeaveReview | None = None,
    reviewer: dict = Depends(require_roles("hr", "admin")),
):
    return await review_leave_request(
        request_id,
        reviewer,
        "Approved",
        review.review_note if review else None,
    )


@router.patch(
    "/{request_id}/reject",
    response_model=LeaveResponse,
)
async def reject_leave_request(
    request_id: str,
    review: LeaveReview | None = None,
    reviewer: dict = Depends(require_roles("hr", "admin")),
):
    return await review_leave_request(
        request_id,
        reviewer,
        "Rejected",
        review.review_note if review else None,
    )


@router.patch(
    "/{request_id}/cancel",
    response_model=LeaveResponse,
)
async def cancel_leave_request(
    request_id: str,
    current_user: dict = Depends(get_current_user),
):
    leave_id = parse_request_id(request_id)
    is_staff = current_user.get("role") in {"hr", "admin"}

    cancel_filter = {
        "_id": leave_id,
        "status": {"$in": ["Pending", "Approved"]},
    }
    if not is_staff:
        cancel_filter["employee_id"] = current_user["employee_id"]

    result = await leave_requests_collection.update_one(
        cancel_filter,
        {"$set": {"status": "Cancelled"}},
    )

    if result.matched_count == 0:
        existing = await leave_requests_collection.find_one({"_id": leave_id})
        if not existing:
            raise HTTPException(
                status_code=404,
                detail="Leave request not found",
            )
        if not is_staff and existing["employee_id"] != current_user["employee_id"]:
            raise HTTPException(
                status_code=403,
                detail="You can only cancel your own leave requests",
            )
        raise HTTPException(
            status_code=409,
            detail="Only pending or approved leave requests can be cancelled",
        )

    updated_leave = await leave_requests_collection.find_one({"_id": leave_id})
    return serialize_leave(updated_leave)
