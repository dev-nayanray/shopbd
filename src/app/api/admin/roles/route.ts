import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/admin/roles - List roles with permissions
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const includePermissions = searchParams.get('includePermissions') !== 'false';
    const includeUserCount = searchParams.get('includeUserCount') !== 'false';

    const roles = await db.role.findMany({
      include: {
        rolePermissions: includePermissions
          ? {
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
            }
          : false,
        _count: includeUserCount
          ? { select: { userRoles: true } }
          : false,
      },
      orderBy: { priority: 'desc' },
    });

    const formattedRoles = roles.map((role) => ({
      id: role.id,
      name: role.name,
      label: role.label,
      description: role.description,
      isSystem: role.isSystem,
      color: role.color,
      priority: role.priority,
      createdAt: role.createdAt,
      updatedAt: role.updatedAt,
      permissions: includePermissions
        ? (role.rolePermissions as Array<{
            id: string;
            permissionId: string;
            permission: {
              id: string;
              name: string;
              label: string;
              category: string;
              description: string | null;
            };
          }>).map((rp) => rp.permission)
        : undefined,
      permissionsCount: includePermissions
        ? (role.rolePermissions as unknown[]).length
        : undefined,
      usersCount: includeUserCount
        ? (role._count as { userRoles: number }).userRoles
        : undefined,
    }));

    return NextResponse.json({
      success: true,
      roles: formattedRoles,
    });
  } catch (error) {
    console.error('Error fetching roles:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch roles' },
      { status: 500 }
    );
  }
}

// POST /api/admin/roles - Create a new role
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, label, description, color, priority, permissionIds } = body;

    // Validate required fields
    if (!name) {
      return NextResponse.json(
        { success: false, error: 'Role name is required' },
        { status: 400 }
      );
    }
    if (!label) {
      return NextResponse.json(
        { success: false, error: 'Role label is required' },
        { status: 400 }
      );
    }

    // Check if role name already exists
    const existingRole = await db.role.findUnique({ where: { name } });
    if (existingRole) {
      return NextResponse.json(
        { success: false, error: 'Role name already exists' },
        { status: 409 }
      );
    }

    // Create role
    const role = await db.role.create({
      data: {
        name,
        label,
        description: description || null,
        color: color || '#10b981',
        priority: priority || 0,
        isSystem: false,
      },
      include: {
        rolePermissions: {
          select: {
            permission: {
              select: {
                id: true,
                name: true,
                label: true,
                category: true,
              },
            },
          },
        },
      },
    });

    // Assign permissions if provided
    if (permissionIds && Array.isArray(permissionIds) && permissionIds.length > 0) {
      await db.rolePermission.createMany({
        data: permissionIds.map((permissionId: string) => ({
          roleId: role.id,
          permissionId,
        })),
        skipDuplicates: true,
      });
    }

    // Fetch the created role with permissions
    const createdRole = await db.role.findUnique({
      where: { id: role.id },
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

    return NextResponse.json(
      {
        success: true,
        role: {
          ...createdRole,
          permissions: createdRole?.rolePermissions.map((rp) => rp.permission) || [],
          permissionsCount: createdRole?.rolePermissions.length || 0,
          usersCount: createdRole?._count.userRoles || 0,
          rolePermissions: undefined,
          _count: undefined,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating role:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create role' },
      { status: 500 }
    );
  }
}
