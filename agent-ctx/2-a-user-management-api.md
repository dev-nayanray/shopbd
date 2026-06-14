# Task 2-a: User Management API Routes - Work Record

## Task
Create comprehensive User Management and RBAC API routes for ShopBD CommerceOS v6.0

## Files Created

### User Management Routes
1. **`/src/app/api/admin/users/route.ts`** - GET (list with search, filter, sort, pagination) and POST (create user)
   - GET: Supports search (name/email/phone), role filter, status filter, sort/order, date range, pagination
   - GET: Returns users WITHOUT passwords, with userRoles included (role details with label, color, priority)
   - GET: Includes ordersCount and reviewsCount via _count
   - POST: Creates user with SHA-256 hashed password
   - POST: Validates required fields (email, password), password min length (6), email uniqueness

2. **`/src/app/api/admin/users/[id]/route.ts`** - GET, PUT, DELETE single user
   - GET: Returns user without password, with full role details, grouped counts
   - PUT: Updates user fields, handles email change (with uniqueness check), password change (re-hashes), role/status change, email verification
   - DELETE: Supports both soft delete (status='banned') via default and hard delete (?hard=true)

3. **`/src/app/api/admin/users/analytics/route.ts`** - GET user analytics
   - Stats: totalUsers, activeUsers, suspendedUsers, bannedUsers, inactiveUsers, newRegistrations (30 days), growth percent
   - User growth by month (last 12 months)
   - Role distribution with labels and colors
   - Status distribution
   - Registration trend (last 30 days by day)
   - Department distribution (top 10)
   - Country distribution (top 10)
   - Email verification rate, 2FA rate, activity rate

4. **`/src/app/api/admin/users/bulk/route.ts`** - POST bulk actions
   - Actions: suspend, activate, delete (soft), hard-delete, assign-role, remove-role
   - Validates userIds array, max 100 per operation
   - Verifies user existence before operations
   - assign-role: Updates both UserRole records and primary role field
   - remove-role: Removes UserRole and updates primary role if needed

5. **`/src/app/api/admin/users/export/route.ts`** - GET export users as CSV
   - Supports same filters as list endpoint
   - Returns proper CSV with Content-Disposition header
   - Escapes CSV fields properly (commas, quotes, newlines)

### RBAC Routes
6. **`/src/app/api/admin/roles/route.ts`** - GET (list roles with permissions), POST (create role)
   - GET: Lists roles with permissions and user counts, ordered by priority
   - GET: Optional includePermissions and includeUserCount params
   - POST: Creates role with optional permissionIds assignment

7. **`/src/app/api/admin/roles/[id]/route.ts`** - GET, PUT, DELETE role
   - GET: Returns role with permissions grouped by category
   - PUT: Updates role fields; system roles can only change color, description, priority
   - DELETE: Prevents deletion of system roles and roles with assigned users

8. **`/src/app/api/admin/permissions/route.ts`** - GET all permissions grouped by category
   - Returns both flat list and grouped by category with display labels and ordering
   - Categories ordered by business logic (users, products, orders, etc.)

9. **`/src/app/api/admin/roles/[id]/permissions/route.ts`** - PUT (update role permissions)
   - Replaces all permissions for a role in a transaction
   - Validates permission IDs exist before assignment
   - Returns updated role with permissions grouped by category

10. **`/src/app/api/admin/roles/[id]/users/route.ts`** - GET users with role, PUT assign/remove users
    - GET: Lists users with this role, supports search and pagination
    - PUT: Accepts addUsers and removeUsers arrays
    - Updates primary role field when adding/removing from highest priority role

## Design Decisions
- Password hashing: SHA-256 (as specified, crypto module)
- All responses use `{ success: boolean, ... }` format
- Soft delete is default (sets status='banned'), hard delete via ?hard=true
- System roles (isSystem=true) have restricted modification
- Primary role field kept in sync with UserRole assignments
- All errors return proper JSON with success: false and error message
- Lint passes with 0 errors/warnings for all new files

## Lint Status
All 10 new files pass lint with 0 errors and 0 warnings.
