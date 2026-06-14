import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// POST /api/admin/users/bulk - Bulk actions on users
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, userIds, role } = body;

    // Validate required fields
    if (!action) {
      return NextResponse.json(
        { success: false, error: 'Action is required' },
        { status: 400 }
      );
    }

    if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
      return NextResponse.json(
        { success: false, error: 'userIds must be a non-empty array' },
        { status: 400 }
      );
    }

    // Limit bulk operations to 100 users at a time
    if (userIds.length > 100) {
      return NextResponse.json(
        { success: false, error: 'Maximum 100 users per bulk operation' },
        { status: 400 }
      );
    }

    // Verify all users exist
    const existingUsers = await db.user.findMany({
      where: { id: { in: userIds } },
      select: { id: true, role: true, status: true },
    });

    if (existingUsers.length !== userIds.length) {
      const foundIds = existingUsers.map((u) => u.id);
      const missingIds = userIds.filter((id: string) => !foundIds.includes(id));
      return NextResponse.json(
        {
          success: false,
          error: `Users not found: ${missingIds.join(', ')}`,
        },
        { status: 404 }
      );
    }

    let affectedCount = 0;

    switch (action) {
      case 'suspend': {
        // Set status to 'suspended'
        const result = await db.user.updateMany({
          where: { id: { in: userIds } },
          data: { status: 'suspended' },
        });
        affectedCount = result.count;
        break;
      }

      case 'activate': {
        // Set status to 'active'
        const result = await db.user.updateMany({
          where: { id: { in: userIds } },
          data: { status: 'active' },
        });
        affectedCount = result.count;
        break;
      }

      case 'delete': {
        // Soft delete - set status to 'banned'
        const result = await db.user.updateMany({
          where: { id: { in: userIds } },
          data: { status: 'banned' },
        });
        affectedCount = result.count;
        break;
      }

      case 'hard-delete': {
        // Hard delete - actually remove from database
        // Delete in transaction to handle cascading
        await db.$transaction(
          userIds.map((id: string) => db.user.delete({ where: { id } }))
        );
        affectedCount = userIds.length;
        break;
      }

      case 'assign-role': {
        // Assign a role to users
        if (!role) {
          return NextResponse.json(
            { success: false, error: 'Role is required for assign-role action' },
            { status: 400 }
          );
        }

        // Verify role exists (by name first, then by ID)
        let targetRole = await db.role.findFirst({
          where: { name: role },
        });

        if (!targetRole) {
          targetRole = await db.role.findUnique({ where: { id: role } });
        }

        if (!targetRole) {
          return NextResponse.json(
            { success: false, error: `Role "${role}" not found` },
            { status: 404 }
          );
        }

        // Also update the user's primary role field
        await db.user.updateMany({
          where: { id: { in: userIds } },
          data: { role: targetRole.name },
        });

        // Create UserRole records (skip existing)
        for (const userId of userIds) {
          const existing = await db.userRole.findUnique({
            where: {
              userId_roleId: { userId, roleId: targetRole.id },
            },
          });
          if (!existing) {
            await db.userRole.create({
              data: { userId, roleId: targetRole.id },
            });
          }
        }
        affectedCount = userIds.length;
        break;
      }

      case 'remove-role': {
        // Remove a role from users
        if (!role) {
          return NextResponse.json(
            { success: false, error: 'Role is required for remove-role action' },
            { status: 400 }
          );
        }

        // Find role (by name first, then by ID)
        let targetRole = await db.role.findFirst({
          where: { name: role },
        });

        if (!targetRole) {
          targetRole = await db.role.findUnique({ where: { id: role } });
        }

        if (!targetRole) {
          return NextResponse.json(
            { success: false, error: `Role "${role}" not found` },
            { status: 404 }
          );
        }

        const deleteResult = await db.userRole.deleteMany({
          where: {
            userId: { in: userIds },
            roleId: targetRole.id,
          },
        });
        affectedCount = deleteResult.count;
        break;
      }

      default:
        return NextResponse.json(
          {
            success: false,
            error: `Unknown action: "${action}". Valid actions: suspend, activate, delete, hard-delete, assign-role, remove-role`,
          },
          { status: 400 }
        );
    }

    return NextResponse.json({
      success: true,
      message: `Successfully performed "${action}" on ${affectedCount} user(s)`,
      affectedCount,
    });
  } catch (error) {
    console.error('Error performing bulk action:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to perform bulk action' },
      { status: 500 }
    );
  }
}
