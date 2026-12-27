# Leave Management

## Workflow

Employees submit leave requests with a leave type, start date, end date, and reason. The backend takes `employee_id` from the authenticated user's MongoDB document, calculates inclusive calendar days, checks for overlapping pending or approved requests, and saves a new request as `Pending`.

HR and admins can list all requests and approve or reject pending requests. Review actions record the reviewer's MongoDB user ID, optional note, and UTC review timestamp. Employees can list and cancel their own pending or approved requests. HR and admins can cancel any pending or approved request.

## Allowed values

- Leave types: `Casual`, `Sick`, `Earned`, `Unpaid`
- Statuses: `Pending`, `Approved`, `Rejected`, `Cancelled`

New requests always start as `Pending`. Date ranges include both the start and end date. A new request is rejected with `409` if it overlaps another request for the same employee whose status is `Pending` or `Approved`.

## API endpoints

All endpoints require an `Authorization: Bearer <access_token>` header unless otherwise noted.

| Method and path | Access | Purpose |
|---|---|---|
| `POST /leaves/` | Any authenticated user | Submit a leave request |
| `GET /leaves/my` | Any authenticated user | List the current user's requests, newest first |
| `GET /leaves/` | HR or admin | List all requests, newest first |
| `PATCH /leaves/{request_id}/approve` | HR or admin | Approve a pending request |
| `PATCH /leaves/{request_id}/reject` | HR or admin | Reject a pending request |
| `PATCH /leaves/{request_id}/cancel` | Employee: own request; HR/admin: any request | Cancel a pending or approved request |

### Submit a request

`POST /leaves/`

```json
{
  "leave_type": "Casual",
  "start_date": "2026-12-28",
  "end_date": "2026-12-30",
  "reason": "Personal work"
}
```

The request body does not accept server-controlled fields such as `employee_id`, `status`, `total_days`, or review metadata.

### Review a request

`PATCH /leaves/{request_id}/approve` or `PATCH /leaves/{request_id}/reject`

The body is optional. To include a note:

```json
{
  "review_note": "Approved for the requested dates."
}
```

Only a request that is still `Pending` can be reviewed. If a request is already processed, the endpoint returns `409`.

## MongoDB document

Requests are stored in the existing `hr_management` database's `leave_requests` collection. The collection is registered in `app/database/connection.py`; it uses the same `AsyncMongoClient` as the rest of the backend.

```json
{
  "employee_id": 1005,
  "leave_type": "Casual",
  "start_date": "2026-12-28",
  "end_date": "2026-12-30",
  "total_days": 3,
  "reason": "Personal work",
  "status": "Pending",
  "reviewed_by": null,
  "review_note": null,
  "reviewed_at": null,
  "created_at": "UTC datetime"
}
```

## Authorization and state changes

Routes reuse `get_current_user()` and `require_roles()` from `app/core/dependencies.py`. Review and cancellation use atomic MongoDB updates filtered by `_id` and the eligible status, so concurrent requests cannot process a request twice. Employee cancellation also includes the current user's `employee_id` in the update filter. A non-owner employee receives `403`; a missing request receives `404`; invalid ObjectId strings receive `400`.

## Code locations

- `app/schemas/leave.py`: request and response validation.
- `app/api/routes/leaves.py`: leave creation, listing, review, cancellation, and serialization.
- `app/database/connection.py`: shared collection reference.
- `app/main.py`: `/leaves` router registration.
