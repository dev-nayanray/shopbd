import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/admin/permissions - Get all permissions grouped by category
export async function GET() {
  try {
    const permissions = await db.permission.findMany({
      orderBy: [{ category: 'asc' }, { name: 'asc' }],
    });

    // Group by category
    const grouped: Record<string, typeof permissions> = {};
    for (const permission of permissions) {
      const category = permission.category;
      if (!grouped[category]) {
        grouped[category] = [];
      }
      grouped[category].push(permission);
    }

    // Category display names and ordering
    const categoryMeta: Record<string, { label: string; order: number }> = {
      users: { label: 'User Management', order: 1 },
      products: { label: 'Product Management', order: 2 },
      orders: { label: 'Order Management', order: 3 },
      inventory: { label: 'Inventory Management', order: 4 },
      customers: { label: 'Customer Management', order: 5 },
      vendors: { label: 'Vendor Management', order: 6 },
      marketing: { label: 'Marketing', order: 7 },
      analytics: { label: 'Analytics & Reports', order: 8 },
      finance: { label: 'Finance & Payments', order: 9 },
      shipping: { label: 'Shipping & Logistics', order: 10 },
      content: { label: 'Content Management', order: 11 },
      support: { label: 'Support & Helpdesk', order: 12 },
      settings: { label: 'Settings & Configuration', order: 13 },
      security: { label: 'Security', order: 14 },
      roles: { label: 'Role Management', order: 15 },
      permissions: { label: 'Permission Management', order: 16 },
      blog: { label: 'Blog & CMS', order: 17 },
      reviews: { label: 'Reviews & Ratings', order: 18 },
      system: { label: 'System Administration', order: 19 },
    };

    // Format grouped permissions with metadata
    const formattedGroups = Object.entries(grouped)
      .map(([category, perms]) => ({
        category,
        label: categoryMeta[category]?.label || category.charAt(0).toUpperCase() + category.slice(1),
        order: categoryMeta[category]?.order || 999,
        permissions: perms,
        count: perms.length,
      }))
      .sort((a, b) => a.order - b.order);

    // Also return flat list for quick lookups
    const flatPermissions = permissions.map((p) => ({
      id: p.id,
      name: p.name,
      label: p.label,
      category: p.category,
      description: p.description,
    }));

    return NextResponse.json({
      success: true,
      permissions: flatPermissions,
      grouped: formattedGroups,
      total: permissions.length,
      categoriesCount: formattedGroups.length,
    });
  } catch (error) {
    console.error('Error fetching permissions:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch permissions' },
      { status: 500 }
    );
  }
}
