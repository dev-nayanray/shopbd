import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const tenantId = searchParams.get('tenantId');
    const topN = parseInt(searchParams.get('top') || '20');

    // Compute CLV from orders
    const customerStats = await db.order.groupBy({
      by: ['userId'],
      where: { status: { in: ['completed', 'delivered'] }, paymentStatus: 'paid' },
      _sum: { totalAmount: true },
      _count: true,
      _min: { createdAt: true },
      _max: { createdAt: true },
      orderBy: { _sum: { totalAmount: 'desc' } },
      take: topN,
    });

    const enrichedCustomers = await Promise.all(
      customerStats.map(async (stat) => {
        const user = await db.user.findUnique({
          where: { id: stat.userId },
          select: { id: true, name: true, email: true, createdAt: true },
        });

        const totalSpent = stat._sum.totalAmount || 0;
        const orderCount = stat._count;
        const avgOrderValue = orderCount > 0 ? totalSpent / orderCount : 0;
        const firstOrder = stat._min.createdAt;
        const lastOrder = stat._max.createdAt;

        const daysSinceFirst = firstOrder
          ? Math.floor((Date.now() - new Date(firstOrder).getTime()) / 86400000)
          : 0;
        const purchaseFrequency = daysSinceFirst > 0 ? orderCount / (daysSinceFirst / 30) : 0;
        const customerLifespan = Math.min(daysSinceFirst / 30, 36); // Cap at 36 months
        const predictedCLV = avgOrderValue * purchaseFrequency * customerLifespan;

        return {
          user,
          totalSpent: Math.round(totalSpent * 100) / 100,
          orderCount,
          avgOrderValue: Math.round(avgOrderValue * 100) / 100,
          purchaseFrequency: Math.round(purchaseFrequency * 100) / 100,
          customerLifespan: Math.round(customerLifespan * 10) / 10,
          predictedCLV: Math.round(predictedCLV * 100) / 100,
          firstOrder,
          lastOrder,
        };
      })
    );

    // Aggregate stats
    const allCustomerStats = await db.order.groupBy({
      by: ['userId'],
      where: { status: { in: ['completed', 'delivered'] }, paymentStatus: 'paid' },
      _sum: { totalAmount: true },
      _count: true,
    });

    const totalCustomers = allCustomerStats.length;
    const totalRevenue = allCustomerStats.reduce((sum, s) => sum + (s._sum.totalAmount || 0), 0);
    const avgCLV = totalCustomers > 0 ? totalRevenue / totalCustomers : 0;

    // Segment distribution
    const segments = {
      high: allCustomerStats.filter(s => (s._sum.totalAmount || 0) >= avgCLV * 2).length,
      medium: allCustomerStats.filter(s => {
        const v = s._sum.totalAmount || 0;
        return v >= avgCLV * 0.5 && v < avgCLV * 2;
      }).length,
      low: allCustomerStats.filter(s => (s._sum.totalAmount || 0) < avgCLV * 0.5).length,
    };

    return NextResponse.json({
      success: true,
      data: {
        summary: {
          totalCustomers,
          totalRevenue: Math.round(totalRevenue * 100) / 100,
          avgCLV: Math.round(avgCLV * 100) / 100,
        },
        segments,
        topCustomers: enrichedCustomers,
      },
    });
  } catch (error) {
    console.error('Error fetching CLV data:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch CLV data' }, { status: 500 });
  }
}
