import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const vendor = await db.vendorProfile.findUnique({ where: { id } });
    if (!vendor) {
      return NextResponse.json({ success: false, error: 'Vendor not found' }, { status: 404 });
    }

    // Get vendor's products
    const products = await db.product.findMany({
      where: { vendorId: id },
      select: { id: true, name: true, price: true, stock: true, createdAt: true },
    });

    const productIds = products.map((p) => p.id);

    // Get order items for vendor's products
    const orderItems = await db.orderItem.findMany({
      where: { productId: { in: productIds } },
      include: {
        order: { select: { id: true, status: true, createdAt: true } },
      },
    });

    // Calculate metrics
    const totalSales = orderItems.reduce((sum, item) => sum + item.quantity, 0);
    const totalRevenue = orderItems.reduce((sum, item) => sum + item.totalPrice, 0);
    const completedOrders = orderItems.filter((item) =>
      ['completed', 'delivered'].includes(item.order.status)
    );
    const completedRevenue = completedOrders.reduce((sum, item) => sum + item.totalPrice, 0);
    const vendorEarnings = completedRevenue * (vendor.commissionRate / 100);

    // Top products by sales
    const productSalesMap = new Map<string, { name: string; sold: number; revenue: number }>();
    for (const item of orderItems) {
      const existing = productSalesMap.get(item.productId) || { name: '', sold: 0, revenue: 0 };
      const product = products.find((p) => p.id === item.productId);
      existing.name = product?.name || 'Unknown';
      existing.sold += item.quantity;
      existing.revenue += item.totalPrice;
      productSalesMap.set(item.productId, existing);
    }

    const topProducts = Array.from(productSalesMap.entries())
      .map(([productId, data]) => ({ productId, ...data }))
      .sort((a, b) => b.sold - a.sold)
      .slice(0, 10);

    // Earnings by month (last 12 months)
    const now = new Date();
    const monthlyEarnings: { month: string; earnings: number; orders: number }[] = [];
    for (let i = 11; i >= 0; i--) {
      const monthStart = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);
      const monthLabel = monthStart.toLocaleString('default', { month: 'short', year: 'numeric' });

      const monthItems = completedOrders.filter((item) => {
        const d = new Date(item.order.createdAt);
        return d >= monthStart && d <= monthEnd;
      });

      const monthRevenue = monthItems.reduce((sum, item) => sum + item.totalPrice, 0);
      monthlyEarnings.push({
        month: monthLabel,
        earnings: Math.round(monthRevenue * (vendor.commissionRate / 100)),
        orders: monthItems.length,
      });
    }

    // Order count by status
    const ordersByStatus: Record<string, number> = {};
    for (const item of orderItems) {
      const status = item.order.status;
      ordersByStatus[status] = (ordersByStatus[status] || 0) + 1;
    }

    return NextResponse.json({
      success: true,
      data: {
        overview: {
          totalProducts: products.length,
          totalSales,
          totalRevenue: Math.round(totalRevenue),
          completedRevenue: Math.round(completedRevenue),
          vendorEarnings: Math.round(vendorEarnings),
          commissionRate: vendor.commissionRate,
          totalOrders: orderItems.length,
          activeProducts: products.filter((p) => p.stock > 0).length,
        },
        topProducts,
        monthlyEarnings,
        ordersByStatus,
      },
    });
  } catch (error) {
    console.error('Error fetching vendor analytics:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch vendor analytics' }, { status: 500 });
  }
}
