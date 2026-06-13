import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '50');
    const warehouseId = searchParams.get('warehouseId') || '';

    const where: Record<string, unknown> = {
      manageStock: true,
      isActive: true,
      stock: { lte: 0 }, // Will be overridden below
    };

    // Products below their low stock threshold
    // Since SQLite doesn't support field comparison directly, we fetch and filter
    const allLowStockProducts = await db.product.findMany({
      where: {
        manageStock: true,
        isActive: true,
        ...(warehouseId ? { warehouseId } : {}),
      },
      include: {
        category: { select: { id: true, name: true } },
        brand: { select: { id: true, name: true } },
        warehouse: { select: { id: true, name: true, code: true } },
      },
    });

    // Filter products where stock <= lowStockThreshold
    const filtered = allLowStockProducts.filter((p) => p.stock <= p.lowStockThreshold);

    const total = filtered.length;
    const skip = (page - 1) * limit;
    const paginated = filtered.slice(skip, skip + limit);

    const alerts = paginated.map((p) => ({
      id: p.id,
      name: p.name,
      sku: p.sku,
      currentStock: p.stock,
      lowStockThreshold: p.lowStockThreshold,
      deficit: p.lowStockThreshold - p.stock,
      category: p.category,
      brand: p.brand,
      warehouse: p.warehouse,
      severity: p.stock <= 0 ? 'out_of_stock' : p.stock <= p.lowStockThreshold / 2 ? 'critical' : 'low',
    }));

    return NextResponse.json({
      success: true,
      data: alerts,
      summary: {
        totalAlerts: total,
        outOfStock: filtered.filter((p) => p.stock <= 0).length,
        critical: filtered.filter((p) => p.stock > 0 && p.stock <= p.lowStockThreshold / 2).length,
        low: filtered.filter((p) => p.stock > p.lowStockThreshold / 2 && p.stock <= p.lowStockThreshold).length,
      },
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Error fetching inventory alerts:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch inventory alerts' }, { status: 500 });
  }
}
