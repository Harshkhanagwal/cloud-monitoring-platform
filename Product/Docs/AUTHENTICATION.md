# Authentication & Authorization

## 1. Overview

The HR Management SaaS application uses an employee-linked authentication system.

Employees do not register themselves. Their accounts are created automatically when HR creates their employee profiles.

The authentication system handles:

- Employee account creation
- Account activation
- Password hashing
- User login
- JWT-based authentication
- Current authenticated user retrieval
- Role-based access control for employee CRUD

## 2. Authentication Architecture

The application maintains two separate MongoDB collections:

### Employees Collection

Stores employee information managed by HR.

Example:

```json
{
  "employee_id": 1005,
  "name": "Priya Mehta",
  "email": "priya.mehta@example.com",
  "department": "Finance",
  "designation": "Financial Analyst",
  "salary": 58000,
  "status": "Active"
}
```

### Users Collection

Stores authentication-related information.

Example:

```json
{
  "employee_id": 1005,
  "email": "priya.mehta@example.com",
  "password_hash": null,
  "role": "employee",
  "is_active": false,
  "activation_token_hash": "hashed_token",
  "activation_expires_at": "2026-12-27T12:00:00Z"
}
```

**Relationship:**

The `employee_id` field connects a user account with its corresponding employee profile.

One employee has one linked user account.

## 3. Employee Account Creation

When HR creates a new employee through:

`POST /employees/`

The backend automatically performs the following operations:

1. Generates a unique Employee ID.
2. Generates a secure random activation token and stores only its SHA-256 hash.
3. Creates an inactive linked user account with a 24-hour token expiry.
4. Creates the employee record. If that insert fails, the new user record is removed.
5. Generates an activation URL using the original token.

During development, the activation URL is printed in the backend terminal instead of being sent through email.

Example:

```text
http://localhost:5173/activate?token=<activation_token>
```

## 4. Account Activation

### Endpoint

`POST /auth/activate`

### Purpose

Allows an employee to activate their account and set their initial password.

### Request Body

```json
{
  "token": "activation_token",
  "password": "SecurePassword123"
}
```

### Activation Process

1. Employee opens the activation link.
2. Frontend extracts the activation token.
3. Employee enters a new password.
4. Frontend sends the token and password to the backend.
5. Backend hashes the received token using SHA-256.
6. Backend searches for the matching user account.
7. Backend validates the token expiry.
8. Backend hashes the password using Argon2.
9. Backend updates the user account.
10. Account status changes to active.
11. Activation token information is removed.

### Successful Response

```json
{
  "message": "Account activated successfully. You can now log in."
}
```

### Activation Rules

- Activation tokens expire after 24 hours.
- Invalid tokens are rejected.
- Expired tokens are rejected.
- An already activated account cannot be activated again.
- Activation tokens are single-use.
- Plain-text passwords are never stored in MongoDB.

## 5. Password Security

The application uses Argon2 password hashing through the `pwdlib` library.

Password hashing is implemented in:

`app/core/security.py`

Functions:

| Function | Purpose |
|---|---|
| `hash_password()` | Hashes a password using Argon2 |
| `verify_password()` | Verifies a password against its stored hash |
| `generate_activation_token()` | Generates a secure random activation token |
| `hash_activation_token()` | Hashes an activation token using SHA-256 |

Passwords are never stored in plain text.

## 6. Login

### Endpoint

`POST /auth/login`

### Request Body

```json
{
  "email": "priya.mehta@example.com",
  "password": "SecurePassword123"
}
```

The backend finds the user by email, rejects inactive accounts, and verifies the password against the Argon2 hash. Successful login returns a signed JWT:

```json
{
  "access_token": "<JWT access token>",
  "token_type": "bearer"
}
```

Unknown email or incorrect password returns `401`. Inactive account returns `403`.

## 7. JWT Configuration and Claims

JWT settings are read from `server/.env`:

| Variable | Purpose |
|---|---|
| `JWT_SECRET_KEY` | Secret used to sign and verify tokens; keep it private. |
| `JWT_ALGORITHM` | Signing algorithm, configured as `HS256`. |
| `JWT_ACCESS_TOKEN_EXPIRE_MINUTES` | Access-token lifetime, configured as `30`. |

The JWT contains `sub` (MongoDB user ID as a string), `employee_id`, `role`, and `exp`. Token creation and decoding are implemented in `app/core/security.py`. The decoder verifies the signature and requires valid `exp` and `sub` claims.

## 8. Current Authenticated User

### Endpoint

`GET /auth/me`

This endpoint uses the reusable `get_current_user()` dependency from `app/core/dependencies.py`. It requires an `Authorization: Bearer <token>` header, validates the JWT, loads the user from MongoDB, and rejects missing, invalid, expired, or inactive accounts with `401`.

Successful response:

```json
{
  "employee_id": 1005,
  "email": "priya.mehta@example.com",
  "role": "employee",
  "is_active": true
}
```

Password hashes and activation-token fields are never included in this response.

### Swagger test

1. Open `/docs` and call `POST /auth/login` with an active user's email and password.
2. Copy `access_token` from the response.
3. Select **Authorize** and enter `Bearer <access_token>`.
4. Call `GET /auth/me` and confirm the safe user fields are returned.
5. Clear authorization and call `/auth/me` to check missing-token handling (`401`).
6. Authorize with a modified token to check invalid-token handling (`401`).
7. Use a validly signed JWT with an `exp` timestamp in the past to check expired-token handling (`401`).

## 9. Role-Based Employee CRUD Access

Employee routes use the reusable `require_roles(...)` dependency from `app/core/dependencies.py`:

| Employee action | Allowed roles |
|---|---|
| List employees (`GET /employees/`) | `hr`, `admin` |
| View one employee (`GET /employees/{employee_id}`) | `hr`, `admin` |
| Create employee (`POST /employees/`) | `hr` only |
| Replace employee (`PUT /employees/{employee_id}`) | `hr`, `admin` |
| Partially update employee (`PATCH /employees/{employee_id}`) | `hr`, `admin` |
| Delete employee (`DELETE /employees/{employee_id}`) | `admin` only |

The role checker first authenticates the Bearer token through `get_current_user()`. Missing or invalid authentication returns `401`; an authenticated user without an allowed role gets `403`.

To protect another route, add the dependency to its decorator:

```python
from fastapi import Depends
from app.core.dependencies import require_roles


@router.get(
    "/example",
    dependencies=[Depends(require_roles("hr", "admin"))],
)
async def example():
    return {"message": "HR or admin access granted"}
```

New employee accounts are assigned the `employee` role. HR and admin access requires the corresponding `role` value on the user document; role assignment and management endpoints are not implemented.

## 10. API Endpoints

| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| POST | `/employees/` | Create employee and linked user account | HR |
| GET | `/employees/` | List employees | HR, admin |
| GET | `/employees/{employee_id}` | View an employee | HR, admin |
| PUT | `/employees/{employee_id}` | Replace employee data | HR, admin |
| PATCH | `/employees/{employee_id}` | Partially update employee data | HR, admin |
| DELETE | `/employees/{employee_id}` | Delete employee | Admin |
| POST | `/auth/activate` | Activate employee account | Public, activation token required |
| POST | `/auth/login` | Authenticate user and generate JWT | Public |
| GET | `/auth/me` | Retrieve authenticated user | Authenticated user |
| POST | `/auth/logout` | Handle logout | Planned |

## 11. User Account Status

| Status | Description |
|---|---|
| Pending Activation | Employee account created, password not set |
| Active | Employee has successfully activated their account |
| Inactive | Account access has been disabled |

The `is_active` field determines whether an account is active.

## 12. Future Improvements

The following authentication features will be implemented:

- Email-based activation links.
- Logout and token invalidation.
- Password reset functionality.
- Refresh token support.

---

**Note:** This documentation reflects the current development implementation. Features marked as planned have not yet been implemented.
