from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator


LeaveType = Literal["Casual", "Sick", "Earned", "Unpaid"]
LeaveStatus = Literal["Pending", "Approved", "Rejected", "Cancelled"]


class LeaveCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    leave_type: LeaveType
    start_date: date
    end_date: date
    reason: str = Field(min_length=1)

    @field_validator("reason")
    @classmethod
    def reason_must_not_be_empty(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("Reason must not be empty")
        return value

    @model_validator(mode="after")
    def validate_date_range(self):
        if self.end_date < self.start_date:
            raise ValueError("End date cannot be earlier than start date")
        return self


class LeaveReview(BaseModel):
    model_config = ConfigDict(extra="forbid")

    review_note: str | None = None


class LeaveResponse(BaseModel):
    id: str
    employee_id: int
    leave_type: LeaveType
    start_date: date
    end_date: date
    total_days: int
    reason: str
    status: LeaveStatus
    reviewed_by: str | None = None
    review_note: str | None = None
    reviewed_at: datetime | None = None
    created_at: datetime
