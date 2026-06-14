import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const [
      totalProducts,
      inStockProducts,
      lowStockProducts,
      outOfStockProducts,
      totalWarehouses,
      activeWarehouses,
      pendingPOs,
      pendingAdjustments,
      recentLogs,
      allProducts,
    ] = await Promise.all([
      db.product.count({ where: { isActive: true } }),
      db.product.count({ where: { isActive: true, stock: { gt: 10 } } }),
      db.product.count({ where: { isActive: true, manageStock: true, stock: { gt: 0, lte: 10 } } }),
      db.product.count({ where: { isActive: true, stock: { lte: 0 } } }),
      db.warehouse.count(),
      db.warehouse.count({ where: { isActive: true } }),
      db.purchaseOrder.count({ where: { status: { in: ['draft', 'sent', 'partially_received'] } } }),
      db.stockAdjustment.count({ where: { status: 'pending' } }),
      db.inventoryLog.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: {
          product: { select: { id: true, name: true } },
          warehouse: { select: { id: true, name: true } },
        },
      }),
      db.product.findMany({
        where: { isActive: true, manageStock: true },
        select: { id: true, name: true, stock: true, lowStockThreshold: true, warehouse: { select: { name: true } } },
        orderBy: { stock: 'asc' },
        take: 10,
      }),
    ]);

    // Stock distribution data for chart
    const stockDistribution = [
      { name: 'In Stock', value: inStockProducts, color: '#10b981' },
      { name: 'Low Stock', value: lowStockProducts, color: '#f59e0b' },
      { name: 'Out of Stock', value: outOfStockProducts, color: '#ef4444' },
    ];

    // Recent movements for chart (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const movementLogs = await db.inventoryLog.findMany({
      where: { createdAt: { gte: sevenDaysAgo } },
      select: { type: true, quantity: true, createdAt: true },
    });

    // Group by day
    const movementsByDay: Record<string, { in: number; out: number }> = {};
    for (const log of movementLogs) {
      const day = new Date(log.createdAt).toISOString().split('T')[0];
      if (!movementsByDay[day]) movementsByDay[day] = { in: 0, out: 0 };
      if (['in', 'restock', 'purchase_order', 'return'].includes(log.type)) {
        movementsByDay[day].in += Math.abs(log.quantity);
      } else {
        movementsByDay[day].out += Math.abs(log.quantity);
      }
    }

    const recentMovementsChart = Object.entries(movementsByDay).map(([date, data]) => ({
      date,
      stockIn: data.in,
      stockOut: data.out,
    }));

    // Top low stock products
    const topLowStock = allProducts.filter((p) => p.stock <= p.lowStockThreshold).slice(0, 5);

    return NextResponse.json({
      success: true,
      data: {
        summary: {
          totalProducts,
          inStockProducts,
          lowStockProducts,
          outOfStockProducts,
          totalWarehouses,
          activeWarehouses,
          pendingPOs,
          pendingAdjustments,
        },
        stockDistribution,
        recentMovementsChart,
        recentLogs,
        topLowStock,
      },
    });
  } catch (error) {
    console.error('Error fetching inventory dashboard:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch inventory dashboard' }, { status: 500 });
  }
}
