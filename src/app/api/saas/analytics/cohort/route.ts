import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const tenantId = searchParams.get('tenantId');
    const months = parseInt(searchParams.get('months') || '6');

    // Get cohort data from CohortData model if tenantId provided
    if (tenantId) {
      const cohortData = await db.cohortData.findMany({
        where: { tenantId },
        orderBy: [{ cohortMonth: 'asc' }, { monthNumber: 'asc' }],
      });

      if (cohortData.length > 0) {
        const cohorts: Record<string, { totalUsers: number; retention: { month: number; retainedUsers: number; revenue: number }[] }> = {};
        for (const row of cohortData) {
          if (!cohorts[row.cohortMonth]) {
            cohorts[row.cohortMonth] = { totalUsers: 0, retention: [] };
          }
          cohorts[row.cohortMonth].totalUsers = row.totalUsers;
          cohorts[row.cohortMonth].retention.push({
            month: row.monthNumber,
            retainedUsers: row.retainedUsers,
            revenue: row.revenue,
          });
        }

        const result = Object.entries(cohorts).map(([cohortMonth, data]) => ({
          cohortMonth,
          totalUsers: data.totalUsers,
          retentionRate: data.retention.map(r => ({
            month: r.month,
            rate: data.totalUsers > 0 ? (r.retainedUsers / data.totalUsers) * 100 : 0,
            retainedUsers: r.retainedUsers,
            revenue: r.revenue,
          })),
        }));

        return NextResponse.json({ success: true, data: result });
      }
    }

    // Compute cohort data from orders if no pre-computed data
    const cutoffDate = new Date();
    cutoffDate.setMonth(cutoffDate.getMonth() - months);

    const orders = await db.order.findMany({
      where: {
        status: { in: ['completed', 'delivered'] },
        createdAt: { gte: cutoffDate },
      },
      select: { userId: true, createdAt: true, totalAmount: true },
      orderBy: { createdAt: 'asc' },
    });

    // Find first purchase month for each user
    const userFirstMonth: Record<string, string> = {};
    for (const order of orders) {
      const month = `${new Date(order.createdAt).getFullYear()}-${String(new Date(order.createdAt).getMonth() + 1).padStart(2, '0')}`;
      if (!userFirstMonth[order.userId] || month < userFirstMonth[order.userId]) {
        userFirstMonth[order.userId] = month;
      }
    }

    // Build cohort groups
    const cohortGroups: Record<string, { users: Set<string>; monthlyData: Record<number, { users: Set<string>; revenue: number }> }> = {};
    for (const order of orders) {
      const orderMonth = `${new Date(order.createdAt).getFullYear()}-${String(new Date(order.createdAt).getMonth() + 1).padStart(2, '0')}`;
      const firstMonth = userFirstMonth[order.userId];
      if (!firstMonth) continue;

      if (!cohortGroups[firstMonth]) {
        cohortGroups[firstMonth] = { users: new Set(), monthlyData: {} };
      }
      cohortGroups[firstMonth].users.add(order.userId);

      const firstDate = new Date(firstMonth + '-01');
      const orderDate = new Date(order.createdAt);
      const monthDiff = (orderDate.getFullYear() - firstDate.getFullYear()) * 12 + (orderDate.getMonth() - firstDate.getMonth());

      if (!cohortGroups[firstMonth].monthlyData[monthDiff]) {
        cohortGroups[firstMonth].monthlyData[monthDiff] = { users: new Set(), revenue: 0 };
      }
      cohortGroups[firstMonth].monthlyData[monthDiff].users.add(order.userId);
      cohortGroups[firstMonth].monthlyData[monthDiff].revenue += order.totalAmount;
    }

    const result = Object.entries(cohortGroups)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([cohortMonth, data]) => ({
        cohortMonth,
        totalUsers: data.users.size,
        retentionRate: Object.entries(data.monthlyData)
          .sort(([a], [b]) => parseInt(a) - parseInt(b))
          .map(([month, monthData]) => ({
            month: parseInt(month),
            rate: data.users.size > 0 ? (monthData.users.size / data.users.size) * 100 : 0,
            retainedUsers: monthData.users.size,
            revenue: Math.round(monthData.revenue * 100) / 100,
          })),
      }));

    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    console.error('Error fetching cohort data:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch cohort data' }, { status: 500 });
  }
}
