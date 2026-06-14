import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/admin/users/analytics - User analytics
export async function GET() {
  try {
    const now = new Date();
    const thirtyDaysAgo = new Date(now);
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    // Core counts in parallel
    const [totalUsers, activeUsers, suspendedUsers, bannedUsers, newRegistrations] = await Promise.all([
      db.user.count(),
      db.user.count({ where: { status: 'active' } }),
      db.user.count({ where: { status: 'suspended' } }),
      db.user.count({ where: { status: 'banned' } }),
      db.user.count({ where: { createdAt: { gte: thirtyDaysAgo } } }),
    ]);

    // Role distribution
    const roleDistribution = await db.user.groupBy({
      by: ['role'],
      _count: { role: true },
      orderBy: { _count: { role: 'desc' } },
    });

    const roleLabels: Record<string, string> = {
      super_admin: 'Super Admin',
      admin: 'Admin',
      manager: 'Manager',
      staff: 'Staff',
      vendor: 'Vendor',
      customer: 'Customer',
      support_agent: 'Support Agent',
      finance_manager: 'Finance Manager',
      marketing_manager: 'Marketing Manager',
    };

    const roleColors: Record<string, string> = {
      super_admin: '#ef4444',
      admin: '#f97316',
      manager: '#eab308',
      staff: '#22c55e',
      vendor: '#06b6d4',
      customer: '#3b82f6',
      support_agent: '#8b5cf6',
      finance_manager: '#ec4899',
      marketing_manager: '#14b8a6',
    };

    const formattedRoleDistribution = roleDistribution.map((item) => ({
      role: item.role,
      label: roleLabels[item.role] || item.role,
      count: item._count.role,
      color: roleColors[item.role] || '#6b7280',
    }));

    // Status distribution
    const statusDistribution = await db.user.groupBy({
      by: ['status'],
      _count: { status: true },
    });

    const formattedStatusDistribution = statusDistribution.map((item) => ({
      status: item.status,
      count: item._count.status,
    }));

    // Simple user growth (last 6 months) - reduced from 12 for performance
    const userGrowth: { month: string; total: number; new: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const mStart = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const mEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0, 23, 59, 59);
      const mLabel = mStart.toLocaleDateString('en-US', {
        month: 'short',
        year: '2-digit',
      });
      const [newUsers, totalUpto] = await Promise.all([
        db.user.count({ where: { createdAt: { gte: mStart, lte: mEnd } } }),
        db.user.count({ where: { createdAt: { lte: mEnd } } }),
      ]);
      userGrowth.push({ month: mLabel, total: totalUpto, new: newUsers });
    }

    // Verified email and 2FA stats
    const [verifiedEmails, twoFactorEnabled] = await Promise.all([
      db.user.count({ where: { emailVerifiedAt: { not: null } } }),
      db.user.count({ where: { twoFactorEnabled: true } }),
    ]);

    return NextResponse.json({
      success: true,
      stats: {
        totalUsers,
        activeUsers,
        suspendedUsers,
        bannedUsers,
        inactiveUsers: totalUsers - activeUsers - suspendedUsers - bannedUsers,
        newRegistrations,
        verifiedEmails,
        twoFactorEnabled,
        verificationRate: totalUsers > 0 ? Math.round((verifiedEmails / totalUsers) * 100) : 0,
        twoFactorRate: totalUsers > 0 ? Math.round((twoFactorEnabled / totalUsers) * 100) : 0,
      },
      userGrowth,
      roleDistribution: formattedRoleDistribution,
      statusDistribution: formattedStatusDistribution,
    });
  } catch (error) {
    console.error('Error fetching user analytics:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch user analytics' },
      { status: 500 }
    );
  }
}
