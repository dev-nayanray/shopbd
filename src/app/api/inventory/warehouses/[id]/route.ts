import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const warehouse = await db.warehouse.findUnique({
      where: { id },
      include: {
        _count: { select: { products: true, inventoryLogs: true } },
        products: {
          select: { id: true, name: true, sku: true, stock: true, mainImage: true, lowStockThreshold: true },
          take: 50,
          orderBy: { stock: 'asc' },
        },
        inventoryLogs: {
          take: 20,
          orderBy: { createdAt: 'desc' },
          include: {
            product: { select: { id: true, name: true, sku: true } },
          },
        },
      },
    });

    if (!warehouse) {
      return NextResponse.json({ success: false, error: 'Warehouse not found' }, { status: 404 });
    }

    const currentStock = warehouse.products.reduce((sum, p) => sum + p.stock, 0);
    const lowStockProducts = warehouse.products.filter((p) => p.stock <= p.lowStockThreshold);

    return NextResponse.json({
      success: true,
      data: {
        ...warehouse,
        currentStock,
        lowStockProducts,
        utilizationPercent: warehouse.capacity > 0 ? Math.round((currentStock / warehouse.capacity) * 100) : 0,
      },
    });
  } catch (error) {
    console.error('Error fetching warehouse:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch warehouse' }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const allowedFields = ['name', 'address', 'city', 'state', 'phone', 'email', 'manager', 'capacity', 'isActive'];
    const data: Record<string, unknown> = {};
    for (const field of allowedFields) {
      if (body[field] !== undefined) data[field] = body[field];
    }

    const warehouse = await db.warehouse.update({
      where: { id },
      data,
    });

    return NextResponse.json({ success: true, data: warehouse, message: 'Warehouse updated' });
  } catch (error) {
    console.error('Error updating warehouse:', error);
    return NextResponse.json({ success: false, error: 'Failed to update warehouse' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Check if warehouse has products
    const productCount = await db.product.count({ where: { warehouseId: id } });
    if (productCount > 0) {
      return NextResponse.json(
        { success: false, error: 'Cannot delete warehouse with assigned products' },
        { status: 400 }
      );
    }

    await db.warehouse.delete({ where: { id } });

    return NextResponse.json({ success: true, message: 'Warehouse deleted successfully' });
  } catch (error) {
    console.error('Error deleting warehouse:', error);
    return NextResponse.json({ success: false, error: 'Failed to delete warehouse' }, { status: 500 });
  }
}
