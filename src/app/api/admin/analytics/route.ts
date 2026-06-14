import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const [
      totalRevenue,
      totalOrders,
      totalCustomers,
      totalProducts,
      recentOrders,
    ] = await Promise.all([
      db.order.aggregate({ _sum: { totalAmount: true }, where: { paymentStatus: 'paid' } }),
      db.order.count(),
      db.user.count({ where: { role: 'customer' } }),
      db.product.count({ where: { isActive: true } }),
      db.order.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { name: true } } },
      }),
    ]);

    // Monthly sales for the last 6 months
    const now = new Date();
    const monthlySales = [];
    for (let i = 5; i >= 0; i--) {
      const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 0, 23, 59, 59);
      const monthOrders = await db.order.findMany({
        where: { createdAt: { gte: start, lte: end }, paymentStatus: 'paid' },
        select: { totalAmount: true },
      });
      const revenue = monthOrders.reduce((sum, o) => sum + o.totalAmount, 0);
      monthlySales.push({
        month: start.toLocaleDateString('en-US', { month: 'short' }),
        revenue,
        orders: monthOrders.length,
      });
    }

    // Order status breakdown
    const orderStatusBreakdown = await db.order.groupBy({
      by: ['status'],
      _count: { status: true },
    });

    // Top products
    const topProducts = await db.product.findMany({
      where: { isActive: true },
      select: { id: true, name: true, totalSold: true, totalRevenue: true },
      orderBy: { totalSold: 'desc' },
      take: 5,
    });

    // Category stats
    const categories = await db.category.findMany({
      include: { _count: { select: { products: true } } },
      take: 10,
    });

    return NextResponse.json({
      stats: {
        totalRevenue: totalRevenue._sum.totalAmount || 0,
        totalOrders,
        totalCustomers,
        totalProducts,
        pendingOrders: 0,
      },
      monthlySales,
      orderStatusBreakdown: orderStatusBreakdown.map(s => ({
        status: s.status,
        count: s._count.status,
      })),
      topProducts: topProducts.map(p => ({
        id: p.id,
        name: p.name,
        totalSold: p.totalSold,
        totalRevenue: p.totalRevenue,
      })),
      categoryStats: categories.map(c => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        productCount: c._count.products,
      })),
    });
  } catch (error) {
    console.error('Error fetching analytics data:', error);
    return NextResponse.json({ error: 'Failed to fetch analytics' }, { status: 500 });
  }
}
