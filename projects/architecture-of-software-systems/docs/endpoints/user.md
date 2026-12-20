### Endpoint where an admin can list the users
Used by the admin view for managing roles. Admin only.

GET request, no body. Query parameters (optional):
- search - part of the username, case-insensitive
- role - only users with this role
- page - zero-based page number, default 0
- size - users per page

response format:
```json
{
    users: [
        {
            id: "String",
            username: "String",
            role: "Role"
        }
    ],
    totalCount: "Number"
}
```

---
### Endpoint where an admin can alter the role of the users
A user has exactly one role. An admin cannot change their own role, so the last admin cannot lock themselves out; the server must enforce this too. Admin only.

PATCH request
```json
{
    id: "String",
    role: "Role"
}
```

response format:
either successful operation or not (error)
