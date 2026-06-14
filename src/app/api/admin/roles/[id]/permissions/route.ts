import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// PUT /api/admin/roles/[id]/permissions - Update role permissions
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { permissionIds } = body;

    // Validate required fields
    if (!Array.isArray(permissionIds)) {
      return NextResponse.json(
        { success: false, error: 'permissionIds must be an array' },
        { status: 400 }
      );
    }

    // Check if role exists
    const existingRole = await db.role.findUnique({
      where: { id },
    });

    if (!existingRole) {
      return NextResponse.json(
        { success: false, error: 'Role not found' },
        { status: 404 }
      );
    }

    // Validate that all permission IDs exist
    if (permissionIds.length > 0) {
      const existingPermissions = await db.permission.findMany({
        where: { id: { in: permissionIds } },
        select: { id: true },
      });

      const foundIds = new Set(existingPermissions.map((p) => p.id));
      const invalidIds = permissionIds.filter(
        (pid: string) => !foundIds.has(pid)
      );

      if (invalidIds.length > 0) {
        return NextResponse.json(
          {
            success: false,
            error: `Invalid permission IDs: ${invalidIds.join(', ')}`,
          },
          { status: 400 }
        );
      }
    }

    // Use transaction to replace all permissions
    await db.$transaction(async (tx) => {
      // Delete all existing role permissions
      await tx.rolePermission.deleteMany({
        where: { roleId: id },
      });

      // Create new role permissions
      if (permissionIds.length > 0) {
        await tx.rolePermission.createMany({
          data: permissionIds.map((permissionId: string) => ({
            roleId: id,
            permissionId,
          })),
          skipDuplicates: true,
        });
      }
    });

    // Fetch updated role with permissions
    const updatedRole = await db.role.findUnique({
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
      },
    });

    // Group permissions by category
    const permissionsByCategory: Record<
      string,
      NonNullable<typeof updatedRole>['rolePermissions'][number]['permission'][]
    > = {};
    if (updatedRole) {
      for (const rp of updatedRole.rolePermissions) {
        const category = rp.permission.category;
        if (!permissionsByCategory[category]) {
          permissionsByCategory[category] = [];
        }
        permissionsByCategory[category].push(rp.permission);
      }
    }

    return NextResponse.json({
      success: true,
      message: `Updated permissions for role "${existingRole.label}"`,
      role: {
        id: updatedRole?.id,
        name: updatedRole?.name,
        label: updatedRole?.label,
        permissions: updatedRole?.rolePermissions.map((rp) => rp.permission) || [],
        permissionsCount: updatedRole?.rolePermissions.length || 0,
        permissionsByCategory,
      },
    });
  } catch (error) {
    console.error('Error updating role permissions:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update role permissions' },
      { status: 500 }
    );
  }
}
