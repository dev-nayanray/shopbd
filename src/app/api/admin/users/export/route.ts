import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/admin/users/export - Export users as CSV
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const role = searchParams.get('role') || '';
    const status = searchParams.get('status') || '';
    const dateFrom = searchParams.get('dateFrom') || '';
    const dateTo = searchParams.get('dateTo') || '';

    // Build where clause (same as list endpoint)
    const where: Record<string, unknown> = {};

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { email: { contains: search } },
        { phone: { contains: search } },
      ];
    }

    if (role) {
      where.role = role;
    }

    if (status) {
      where.status = status;
    }

    if (dateFrom || dateTo) {
      where.createdAt = {
        ...(dateFrom ? { gte: new Date(dateFrom) } : {}),
        ...(dateTo ? { lte: new Date(dateTo) } : {}),
      };
    }

    // Fetch users without passwords
    const users = await db.user.findMany({
      where,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        phone: true,
        company: true,
        jobTitle: true,
        department: true,
        city: true,
        state: true,
        country: true,
        zipCode: true,
        status: true,
        loyaltyPoints: true,
        twoFactorEnabled: true,
        emailVerifiedAt: true,
        lastLoginAt: true,
        loginCount: true,
        createdAt: true,
        updatedAt: true,
        userRoles: {
          select: {
            role: {
              select: { name: true, label: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Build CSV
    const csvHeaders = [
      'ID',
      'Name',
      'Email',
      'Role',
      'Phone',
      'Company',
      'Job Title',
      'Department',
      'City',
      'State',
      'Country',
      'Zip Code',
      'Status',
      'Loyalty Points',
      '2FA Enabled',
      'Email Verified',
      'Last Login',
      'Login Count',
      'Roles',
      'Created At',
      'Updated At',
    ];

    const csvRows = users.map((user) => [
      escapeCsvField(user.id),
      escapeCsvField(user.name || ''),
      escapeCsvField(user.email),
      escapeCsvField(user.role),
      escapeCsvField(user.phone || ''),
      escapeCsvField(user.company || ''),
      escapeCsvField(user.jobTitle || ''),
      escapeCsvField(user.department || ''),
      escapeCsvField(user.city || ''),
      escapeCsvField(user.state || ''),
      escapeCsvField(user.country || ''),
      escapeCsvField(user.zipCode || ''),
      escapeCsvField(user.status),
      String(user.loyaltyPoints),
      user.twoFactorEnabled ? 'Yes' : 'No',
      user.emailVerifiedAt ? 'Yes' : 'No',
      user.lastLoginAt ? user.lastLoginAt.toISOString() : '',
      String(user.loginCount),
      escapeCsvField(user.userRoles.map((ur) => ur.role.label).join(', ')),
      user.createdAt.toISOString(),
      user.updatedAt.toISOString(),
    ]);

    const csvContent = [
      csvHeaders.join(','),
      ...csvRows.map((row) => row.join(',')),
    ].join('\n');

    // Return CSV with proper headers
    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="users-export-${new Date().toISOString().split('T')[0]}.csv"`,
      },
    });
  } catch (error) {
    console.error('Error exporting users:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to export users' },
      { status: 500 }
    );
  }
}

// Helper to escape CSV fields
function escapeCsvField(value: string): string {
  if (value.includes(',') || value.includes('"') || value.includes('\n')) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}
