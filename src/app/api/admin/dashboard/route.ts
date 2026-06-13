import { db } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    // Get total counts
    const [
      totalProducts,
      totalOrders,
      totalCustomers,
      totalRevenue,
      pendingOrders,
      recentOrders,
    ] = await Promise.all([
      db.product.count({ where: { isActive: true } }),
      db.order.count(),
      db.user.count({ where: { role: 'customer' } }),
      db.order.aggregate({
        where: { status: { in: ['completed', 'delivered'] } },
        _sum: { totalAmount: true },
      }),
      db.order.count({ where: { status: 'pending' } }),
      db.order.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, name: true, email: true } },
          items: { select: { productName: true, quantity: true, totalPrice: true } },
        },
      }),
    ]);

    // Monthly sales data for charts (last 6 months)
    const now = new Date();
    const monthlySales = [];
    for (let i = 5; i >= 0; i--) {
      const monthStart = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0, 23, 59, 59);
      const monthName = monthStart.toLocaleDateString('en-US', { month: 'short' });

      const monthData = await db.order.aggregate({
        where: {
          createdAt: { gte: monthStart, lte: monthEnd },
          status: { not: 'cancelled' },
        },
        _sum: { totalAmount: true },
        _count: true,
      });

      monthlySales.push({
        month: monthName,
        revenue: monthData._sum.totalAmount || 0,
        orders: monthData._count,
      });
    }

    // Order status breakdown
    const orderStatusBreakdown = await db.order.groupBy({
      by: ['status'],
      _count: { status: true },
    });

    // Category-wise product count
    const categoryStats = await db.category.findMany({
      where: { isActive: true },
      include: { _count: { select: { products: { where: { isActive: true } } } } },
      orderBy: { sortOrder: 'asc' },
    });

    // Top selling products
    const topProducts = await db.orderItem.groupBy({
      by: ['productId'],
      _sum: { quantity: true, totalPrice: true },
      orderBy: { _sum: { quantity: 'desc' } },
      take: 5,
    });

    const topProductsWithDetails = await Promise.all(
      topProducts.map(async (item) => {
        const product = await db.product.findUnique({
          where: { id: item.productId },
          select: { id: true, name: true, slug: true, mainImage: true, price: true },
        });
        return {
          ...product,
          totalSold: item._sum.quantity,
          totalRevenue: item._sum.totalPrice,
        };
      })
    );

    return NextResponse.json({
      stats: {
        totalRevenue: totalRevenue._sum.totalAmount || 0,
        totalOrders,
        totalCustomers,
        totalProducts,
        pendingOrders,
      },
      recentOrders,
      monthlySales,
      orderStatusBreakdown: orderStatusBreakdown.map((item) => ({
        status: item.status,
        count: item._count.status,
      })),
      categoryStats: categoryStats.map((cat) => ({
        id: cat.id,
        name: cat.name,
        slug: cat.slug,
        productCount: cat._count.products,
      })),
      topProducts: topProductsWithDetails,
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    return NextResponse.json({ error: 'Failed to fetch dashboard stats' }, { status: 500 });
  }
}
