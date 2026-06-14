import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const tenantId = searchParams.get('tenantId');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const compare = searchParams.get('compare') === 'true';
    const breakdown = searchParams.get('breakdown'); // daily, weekly, monthly

    const dateFilter: Record<string, unknown> = {};
    if (startDate) dateFilter.gte = new Date(startDate);
    if (endDate) dateFilter.lte = new Date(endDate);

    // Base revenue query
    const where: Record<string, unknown> = {
      status: { in: ['completed', 'delivered'] },
      paymentStatus: 'paid',
    };
    if (startDate || endDate) where.createdAt = dateFilter;

    const [currentRevenue, currentOrders, avgOrderValue] = await Promise.all([
      db.order.aggregate({ _sum: { totalAmount: true }, where }),
      db.order.count({ where }),
      db.order.aggregate({ _avg: { totalAmount: true }, where }),
    ]);

    let comparisonData: { previous: { revenue: number; orders: number }; change: { revenue: number; orders: number } } | null = null;
    if (compare && startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const diff = end.getTime() - start.getTime();
      const prevStart = new Date(start.getTime() - diff);
      const prevEnd = new Date(start.getTime());

      const prevWhere = {
        ...where,
        createdAt: { gte: prevStart, lt: prevStart },
      };
      const prevWhereFixed = {
        status: { in: ['completed', 'delivered'] },
        paymentStatus: 'paid',
        createdAt: { gte: prevStart, lt: start },
      };

      const [prevRevenue, prevOrders] = await Promise.all([
        db.order.aggregate({ _sum: { totalAmount: true }, where: prevWhereFixed }),
        db.order.count({ where: prevWhereFixed }),
      ]);

      const currentTotal = currentRevenue._sum.totalAmount || 0;
      const prevTotal = prevRevenue._sum.totalAmount || 0;
      const revenueChange = prevTotal > 0 ? ((currentTotal - prevTotal) / prevTotal) * 100 : 0;

      comparisonData = {
        previous: { revenue: prevTotal, orders: prevOrders },
        change: {
          revenue: revenueChange,
          orders: prevOrders > 0 ? ((currentOrders - prevOrders) / prevOrders) * 100 : 0,
        },
      };
    }

    let breakdownData: { period: string; revenue: number; orders: number }[] | null = null;
    if (breakdown) {
      const orders = await db.order.findMany({
        where,
        select: { totalAmount: true, createdAt: true },
        orderBy: { createdAt: 'asc' },
      });

      const grouped: Record<string, { revenue: number; orders: number }> = {};
      for (const order of orders) {
        let key: string;
        const d = new Date(order.createdAt);
        if (breakdown === 'daily') {
          key = d.toISOString().split('T')[0];
        } else if (breakdown === 'weekly') {
          const weekStart = new Date(d);
          weekStart.setDate(d.getDate() - d.getDay());
          key = weekStart.toISOString().split('T')[0];
        } else {
          key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        }
        if (!grouped[key]) grouped[key] = { revenue: 0, orders: 0 };
        grouped[key].revenue += order.totalAmount;
        grouped[key].orders += 1;
      }

      breakdownData = Object.entries(grouped).map(([period, data]) => ({
        period,
        ...data,
      }));
    }

    // Tenant-specific analytics from TenantAnalytic model
    let tenantAnalytics: { date: Date; value: number; dimensions: unknown }[] | null = null;
    if (tenantId) {
      const analyticsWhere: Record<string, unknown> = { tenantId, metric: 'revenue' };
      if (startDate || endDate) {
        const dateWhere: Record<string, unknown> = {};
        if (startDate) dateWhere.gte = new Date(startDate);
        if (endDate) dateWhere.lte = new Date(endDate);
        analyticsWhere.date = dateWhere;
      }

      const analytics = await db.tenantAnalytic.findMany({
        where: analyticsWhere,
        orderBy: { date: 'asc' },
      });

      tenantAnalytics = analytics.map(a => ({
        date: a.date,
        value: a.value,
        dimensions: a.dimensions ? JSON.parse(a.dimensions) : null,
      }));
    }

    return NextResponse.json({
      success: true,
      data: {
        summary: {
          revenue: currentRevenue._sum.totalAmount || 0,
          orders: currentOrders,
          avgOrderValue: avgOrderValue._avg.totalAmount || 0,
        },
        comparison: comparisonData,
        breakdown: breakdownData,
        tenantAnalytics,
      },
    });
  } catch (error) {
    console.error('Error fetching revenue analytics:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch revenue analytics' }, { status: 500 });
  }
}
