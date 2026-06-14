import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const search = searchParams.get('search') || '';
    const productId = searchParams.get('productId') || '';
    const warehouseId = searchParams.get('warehouseId') || '';
    const type = searchParams.get('type') || '';
    const startDate = searchParams.get('startDate') || '';
    const endDate = searchParams.get('endDate') || '';
    const sort = searchParams.get('sort') || 'createdAt';
    const order = searchParams.get('order') || 'desc';

    const where: Record<string, unknown> = {};

    if (productId) where.productId = productId;
    if (warehouseId) where.warehouseId = warehouseId;
    if (type) where.type = type;

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) (where.createdAt as Record<string, unknown>).gte = new Date(startDate);
      if (endDate) (where.createdAt as Record<string, unknown>).lte = new Date(endDate);
    }

    if (search) {
      where.OR = [
        { reason: { contains: search } },
        { referenceId: { contains: search } },
      ];
    }

    const skip = (page - 1) * limit;
    const orderBy: Record<string, string> = { [sort]: order };

    const [logs, total] = await Promise.all([
      db.inventoryLog.findMany({
        where,
        include: {
          product: { select: { id: true, name: true, sku: true, mainImage: true } },
          warehouse: { select: { id: true, name: true, code: true } },
        },
        orderBy,
        skip,
        take: limit,
      }),
      db.inventoryLog.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: logs,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Error fetching inventory logs:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch inventory logs' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { productId, warehouseId, type, quantity, reason, referenceId, performedBy } = body;

    if (!productId || !type || quantity === undefined) {
      return NextResponse.json(
        { success: false, error: 'productId, type, and quantity are required' },
        { status: 400 }
      );
    }

    const validTypes = ['in', 'out', 'adjustment', 'return', 'purchase_order', 'sale', 'restock', 'transfer'];
    if (!validTypes.includes(type)) {
      return NextResponse.json(
        { success: false, error: `Invalid type. Must be: ${validTypes.join(', ')}` },
        { status: 400 }
      );
    }

    const product = await db.product.findUnique({ where: { id: productId } });
    if (!product) {
      return NextResponse.json({ success: false, error: 'Product not found' }, { status: 404 });
    }

    const previousStock = product.stock;
    let newStock: number;

    if (type === 'in' || type === 'return' || type === 'purchase_order' || type === 'restock') {
      newStock = previousStock + quantity;
    } else if (type === 'out' || type === 'sale') {
      newStock = Math.max(0, previousStock - quantity);
    } else {
      // adjustment/transfer: quantity is the delta
      newStock = Math.max(0, previousStock + quantity);
    }

    const [log] = await Promise.all([
      db.inventoryLog.create({
        data: {
          productId,
          warehouseId: warehouseId || null,
          type,
          quantity,
          previousStock,
          newStock,
          reason: reason || null,
          referenceId: referenceId || null,
          performedBy: performedBy || null,
        },
        include: {
          product: { select: { id: true, name: true, sku: true } },
          warehouse: { select: { id: true, name: true, code: true } },
        },
      }),
      db.product.update({
        where: { id: productId },
        data: { stock: newStock },
      }),
    ]);

    return NextResponse.json(
      { success: true, data: log, message: 'Inventory log created' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating inventory log:', error);
    return NextResponse.json({ success: false, error: 'Failed to create inventory log' }, { status: 500 });
  }
}
