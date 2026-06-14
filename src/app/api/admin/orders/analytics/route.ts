import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    // Core analytics
    const [
      totalOrders,
      pendingOrders,
      todayRevenueAgg,
      totalRevenueAgg,
      ordersByStatus,
    ] = await Promise.all([
      db.order.count(),
      db.order.count({ where: { status: 'pending' } }),
      db.order.aggregate({
        where: {
          createdAt: { gte: todayStart },
          status: { not: 'cancelled' },
        },
        _sum: { totalAmount: true },
      }),
      db.order.aggregate({
        where: { status: { in: ['completed', 'delivered'] } },
        _sum: { totalAmount: true },
      }),
      db.order.groupBy({
        by: ['status'],
        _count: { status: true },
      }),
    ]);

    const revenueToday = todayRevenueAgg._sum.totalAmount || 0;
    const totalRevenue = totalRevenueAgg._sum.totalAmount || 0;
    const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    // Daily trend for last 14 days
    const dailyTrend: { date: string; orders: number; revenue: number }[] = [];
    for (let i = 13; i >= 0; i--) {
      const dayStart = new Date(now);
      dayStart.setDate(dayStart.getDate() - i);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(dayStart);
      dayEnd.setDate(dayEnd.getDate() + 1);

      const dayData = await db.order.aggregate({
        where: {
          createdAt: { gte: dayStart, lt: dayEnd },
          status: { not: 'cancelled' },
        },
        _sum: { totalAmount: true },
        _count: true,
      });

      dailyTrend.push({
        date: dayStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        orders: dayData._count,
        revenue: dayData._sum.totalAmount || 0,
      });
    }

    return NextResponse.json({
      totalOrders,
      pendingOrders,
      revenueToday,
      averageOrderValue: Math.round(averageOrderValue * 100) / 100,
      ordersByStatus: ordersByStatus.map((item) => ({
        status: item.status,
        count: item._count.status,
      })),
      dailyTrend,
    });
  } catch (error) {
    console.error('Error fetching order analytics:', error);
    return NextResponse.json({ error: 'Failed to fetch analytics' }, { status: 500 });
  }
}
