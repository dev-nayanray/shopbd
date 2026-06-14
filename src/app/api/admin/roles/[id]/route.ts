import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/admin/roles/[id] - Get a single role
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const role = await db.role.findUnique({
      where: { id },
      include: {
        rolePermissions: {
          select: {
            id: true,
            permissionId: true,
            permission: {
              select: {
                id: true,
                name: true,
                label: true,
                category: true,
                description: true,
              },
            },
          },
          orderBy: { permission: { category: 'asc' } },
        },
        _count: { select: { userRoles: true } },
      },
    });

    if (!role) {
      return NextResponse.json(
        { success: false, error: 'Role not found' },
        { status: 404 }
      );
    }

    // Group permissions by category
    const permissionsByCategory: Record<string, typeof role.rolePermissions> = {};
    for (const rp of role.rolePermissions) {
      const category = rp.permission.category;
      if (!permissionsByCategory[category]) {
        permissionsByCategory[category] = [];
      }
      permissionsByCategory[category].push(rp);
    }

    return NextResponse.json({
      success: true,
      role: {
        id: role.id,
        name: role.name,
        label: role.label,
        description: role.description,
        isSystem: role.isSystem,
        color: role.color,
        priority: role.priority,
        createdAt: role.createdAt,
        updatedAt: role.updatedAt,
        permissions: role.rolePermissions.map((rp) => rp.permission),
        permissionsCount: role.rolePermissions.length,
        permissionsByCategory: Object.fromEntries(
          Object.entries(permissionsByCategory).map(([cat, rps]) => [
            cat,
            rps.map((rp) => rp.permission),
          ])
        ),
        usersCount: role._count.userRoles,
      },
    });
  } catch (error) {
    console.error('Error fetching role:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch role' },
      { status: 500 }
    );
  }
}

// PUT /api/admin/roles/[id] - Update a role
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    // Check if role exists
    const existingRole = await db.role.findUnique({ where: { id } });
    if (!existingRole) {
      return NextResponse.json(
        { success: false, error: 'Role not found' },
        { status: 404 }
      );
    }

    // System roles can only have limited changes
    if (existingRole.isSystem) {
      const allowedFields = ['color', 'description', 'priority'];
      const attemptedFields = Object.keys(body).filter(
        (key) => !allowedFields.includes(key) && key !== 'permissionIds'
      );
      if (attemptedFields.length > 0) {
        return NextResponse.json(
          {
            success: false,
            error: `System role cannot have these fields changed: ${attemptedFields.join(', ')}`,
          },
          { status: 403 }
        );
      }
    }

    // Build update data
    const updateData: Record<string, unknown> = {};
    if (body.label !== undefined) updateData.label = body.label;
    if (body.description !== undefined) updateData.description = body.description;
    if (body.color !== undefined) updateData.color = body.color;
    if (body.priority !== undefined) updateData.priority = body.priority;

    // Handle name change (check uniqueness)
    if (body.name !== undefined && body.name !== existingRole.name) {
      if (existingRole.isSystem) {
        return NextResponse.json(
          { success: false, error: 'System role name cannot be changed' },
          { status: 403 }
        );
      }
      const nameExists = await db.role.findUnique({ where: { name: body.name } });
      if (nameExists) {
        return NextResponse.json(
          { success: false, error: 'Role name already exists' },
          { status: 409 }
        );
      }
      updateData.name = body.name;
    }

    // Update role
    const role = await db.role.update({
      where: { id },
      data: updateData,
      include: {
        rolePermissions: {
          select: {
            id: true,
            permissionId: true,
            permission: {
              select: {
                id: true,
                name: true,
                label: true,
                category: true,
                description: true,
              },
            },
          },
        },
        _count: { select: { userRoles: true } },
      },
    });

    return NextResponse.json({
      success: true,
      role: {
        id: role.id,
        name: role.name,
        label: role.label,
        description: role.description,
        isSystem: role.isSystem,
        color: role.color,
        priority: role.priority,
        createdAt: role.createdAt,
        updatedAt: role.updatedAt,
        permissions: role.rolePermissions.map((rp) => rp.permission),
        permissionsCount: role.rolePermissions.length,
        usersCount: role._count.userRoles,
      },
    });
  } catch (error) {
    console.error('Error updating role:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update role' },
      { status: 500 }
    );
  }
}

// DELETE /api/admin/roles/[id] - Delete a role
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Check if role exists
    const existingRole = await db.role.findUnique({
      where: { id },
      include: { _count: { select: { userRoles: true } } },
    });

    if (!existingRole) {
      return NextResponse.json(
        { success: false, error: 'Role not found' },
        { status: 404 }
      );
    }

    // System roles cannot be deleted
    if (existingRole.isSystem) {
      return NextResponse.json(
        { success: false, error: 'System roles cannot be deleted' },
        { status: 403 }
      );
    }

    // Check if role has assigned users
    if (existingRole._count.userRoles > 0) {
      return NextResponse.json(
        {
          success: false,
          error: `Cannot delete role with ${existingRole._count.userRoles} assigned user(s). Remove users from this role first.`,
        },
        { status: 400 }
      );
    }

    // Delete role (cascade will delete RolePermissions)
    await db.role.delete({ where: { id } });

    return NextResponse.json({
      success: true,
      message: 'Role deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting role:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete role' },
      { status: 500 }
    );
  }
}
