import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const tenantId = searchParams.get('tenantId');
    const period = searchParams.get('period') || 'monthly'; // daily, weekly, monthly
    const months = parseInt(searchParams.get('months') || '6');

    const cutoffDate = new Date();
    cutoffDate.setMonth(cutoffDate.getMonth() - months);

    // Get all users who made at least one order in the period
    const orders = await db.order.findMany({
      where: { createdAt: { gte: cutoffDate } },
      select: { userId: true, createdAt: true },
      orderBy: { createdAt: 'asc' },
    });

    // Group orders by user and time period
    const userPeriods: Record<string, Set<string>> = {};
    for (const order of orders) {
      if (!userPeriods[order.userId]) userPeriods[order.userId] = new Set();
      const d = new Date(order.createdAt);
      let key: string;
      if (period === 'daily') {
        key = d.toISOString().split('T')[0];
      } else if (period === 'weekly') {
        const weekStart = new Date(d);
        weekStart.setDate(d.getDate() - d.getDay());
        key = weekStart.toISOString().split('T')[0];
      } else {
        key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      }
      userPeriods[order.userId].add(key);
    }

    // Calculate retention for each period
    const allPeriods = new Set<string>();
    Object.values(userPeriods).forEach(periods => periods.forEach(p => allPeriods.add(p)));
    const sortedPeriods = Array.from(allPeriods).sort();

    const retentionData = sortedPeriods.map((period, index) => {
      const newUsers = Object.entries(userPeriods).filter(([_, periods]) => {
        const sorted = Array.from(periods).sort();
        return sorted[0] === period;
      });

      const retainedInNext = index < sortedPeriods.length - 1
        ? newUsers.filter(([_, periods]) => periods.has(sortedPeriods[index + 1])).length
        : 0;

      const retainedInPeriod2 = index < sortedPeriods.length - 2
        ? newUsers.filter(([_, periods]) => periods.has(sortedPeriods[index + 2])).length
        : 0;

      const retainedInPeriod3 = index < sortedPeriods.length - 3
        ? newUsers.filter(([_, periods]) => periods.has(sortedPeriods[index + 3])).length
        : 0;

      return {
        period,
        newUsers: newUsers.length,
        retention: {
          period1: newUsers.length > 0 ? Math.round((retainedInNext / newUsers.length) * 10000) / 100 : 0,
          period2: newUsers.length > 0 ? Math.round((retainedInPeriod2 / newUsers.length) * 10000) / 100 : 0,
          period3: newUsers.length > 0 ? Math.round((retainedInPeriod3 / newUsers.length) * 10000) / 100 : 0,
        },
        retainedUsers: {
          period1: retainedInNext,
          period2: retainedInPeriod2,
          period3: retainedInPeriod3,
        },
      };
    });

    // Overall retention rate
    const totalUsers = Object.keys(userPeriods).length;
    const multiPeriodUsers = Object.values(userPeriods).filter(p => p.size > 1).length;
    const overallRetention = totalUsers > 0 ? (multiPeriodUsers / totalUsers) * 100 : 0;

    return NextResponse.json({
      success: true,
      data: {
        overallRetention: Math.round(overallRetention * 100) / 100,
        totalUsers,
        repeatUsers: multiPeriodUsers,
        period,
        retentionByPeriod: retentionData,
      },
    });
  } catch (error) {
    console.error('Error fetching retention analytics:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch retention analytics' }, { status: 500 });
  }
}
