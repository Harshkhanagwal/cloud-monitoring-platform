# Authentication & Authorization

## 1. Overview

The HR Management SaaS application uses an employee-linked authentication system.

Employees do not register themselves. Their accounts are created automatically when HR creates their employee profiles.

The authentication system handles:

- Employee account creation
- Account activation
- Password hashing
- User login (planned)
- JWT-based authentication (planned)
- Role-based access control (planned)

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
2. Creates the employee record in MongoDB.
3. Generates a secure random activation token.
4. Hashes the activation token using SHA-256.
5. Creates a linked user account in the `users` collection.
6. Sets the account status to inactive.
7. Sets an activation token expiry of 24 hours.
8. Generates an activation URL.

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

## 6. API Endpoints

| Method | Endpoint | Purpose | Status |
|---|---|---|---|
| POST | `/employees/` | Create employee and linked user account | Implemented |
| POST | `/auth/activate` | Activate employee account | Implemented |
| POST | `/auth/login` | Authenticate user and generate JWT | Planned |
| GET | `/auth/me` | Retrieve authenticated user | Planned |
| POST | `/auth/logout` | Handle logout | Planned |

## 7. User Account Status

| Status | Description |
|---|---|
| Pending Activation | Employee account created, password not set |
| Active | Employee has successfully activated their account |
| Inactive | Account access has been disabled |

The `is_active` field determines whether an account is active.

## 8. Future Improvements

The following authentication features will be implemented:

- Email-based activation links.
- JWT access token generation.
- Login using email and password.
- Protected API endpoints.
- Current authenticated user retrieval.
- Role-based access control.
- Logout and token invalidation.
- Password reset functionality.
- Refresh token support.

---

**Note:** This documentation reflects the current development implementation. Features marked as planned have not yet been implemented.