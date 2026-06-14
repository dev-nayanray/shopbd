import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/admin/roles/[id]/users - Get users with this role
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const search = searchParams.get('search') || '';

    // Check if role exists
    const existingRole = await db.role.findUnique({ where: { id } });
    if (!existingRole) {
      return NextResponse.json(
        { success: false, error: 'Role not found' },
        { status: 404 }
      );
    }

    const skip = (page - 1) * limit;

    // Build where for users with this role
    const where: Record<string, unknown> = {
      userRoles: { some: { roleId: id } },
    };

    // Add search filter
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { email: { contains: search } },
        { phone: { contains: search } },
      ];
    }

    const [users, total] = await Promise.all([
      db.user.findMany({
        where,
        select: {
          id: true,
          email: true,
          name: true,
          avatar: true,
          phone: true,
          company: true,
          jobTitle: true,
          department: true,
          status: true,
          lastLoginAt: true,
          createdAt: true,
          userRoles: {
            select: {
              id: true,
              roleId: true,
              role: {
                select: {
                  id: true,
                  name: true,
                  label: true,
                  color: true,
                },
              },
            },
          },
        },
        orderBy: { name: 'asc' },
        skip,
        take: limit,
      }),
      db.user.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      role: {
        id: existingRole.id,
        name: existingRole.name,
        label: existingRole.label,
      },
      users,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching role users:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch role users' },
      { status: 500 }
    );
  }
}

// PUT /api/admin/roles/[id]/users - Assign or remove users from role
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { addUsers, removeUsers } = body;

    // Check if role exists
    const existingRole = await db.role.findUnique({ where: { id } });
    if (!existingRole) {
      return NextResponse.json(
        { success: false, error: 'Role not found' },
        { status: 404 }
      );
    }

    // Validate input
    if (
      (!addUsers || !Array.isArray(addUsers)) &&
      (!removeUsers || !Array.isArray(removeUsers))
    ) {
      return NextResponse.json(
        {
          success: false,
          error: 'Provide addUsers and/or removeUsers arrays with user IDs',
        },
        { status: 400 }
      );
    }

    let addedCount = 0;
    let removedCount = 0;

    // Add users to role
    if (addUsers && Array.isArray(addUsers) && addUsers.length > 0) {
      // Verify users exist
      const existingUsers = await db.user.findMany({
        where: { id: { in: addUsers } },
        select: { id: true },
      });
      const validUserIds = new Set(existingUsers.map((u) => u.id));
      const invalidUserIds = addUsers.filter(
        (uid: string) => !validUserIds.has(uid)
      );

      if (invalidUserIds.length > 0) {
        return NextResponse.json(
          {
            success: false,
            error: `Users not found: ${invalidUserIds.join(', ')}`,
          },
          { status: 404 }
        );
      }

      // Create UserRole records (skip duplicates)
      const createResults = await db.userRole.createMany({
        data: addUsers.map((userId: string) => ({
          userId,
          roleId: id,
        })),
        skipDuplicates: true,
      });
      addedCount = createResults.count;

      // Also update the user's primary role if it's the highest priority role
      for (const userId of addUsers) {
        const user = await db.user.findUnique({
          where: { id: userId },
          select: { role: true, userRoles: { include: { role: true } } },
        });

        if (user) {
          // Find the highest priority role
          const highestPriorityRole = user.userRoles
            .map((ur) => ur.role)
            .sort((a, b) => b.priority - a.priority)[0];

          if (
            highestPriorityRole &&
            highestPriorityRole.name !== user.role
          ) {
            await db.user.update({
              where: { id: userId },
              data: { role: highestPriorityRole.name },
            });
          }
        }
      }
    }

    // Remove users from role
    if (removeUsers && Array.isArray(removeUsers) && removeUsers.length > 0) {
      const deleteResult = await db.userRole.deleteMany({
        where: {
          roleId: id,
          userId: { in: removeUsers },
        },
      });
      removedCount = deleteResult.count;

      // Update primary role for affected users
      for (const userId of removeUsers) {
        const user = await db.user.findUnique({
          where: { id: userId },
          select: { role: true, userRoles: { include: { role: true } } },
        });

        if (user && user.role === existingRole.name) {
          // Find the next highest priority role
          const remainingRoles = user.userRoles
            .map((ur) => ur.role)
            .sort((a, b) => b.priority - a.priority);

          const newPrimaryRole =
            remainingRoles.length > 0 ? remainingRoles[0].name : 'customer';

          await db.user.update({
            where: { id: userId },
            data: { role: newPrimaryRole },
          });
        }
      }
    }

    return NextResponse.json({
      success: true,
      message: `Role "${existingRole.label}" updated: ${addedCount} user(s) added, ${removedCount} user(s) removed`,
      addedCount,
      removedCount,
    });
  } catch (error) {
    console.error('Error updating role users:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update role users' },
      { status: 500 }
    );
  }
}
