import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const productId = searchParams.get('productId') || '';
    const type = searchParams.get('type') || '';
    const sort = searchParams.get('sort') || 'createdAt';
    const order = searchParams.get('order') || 'desc';

    const where: Record<string, unknown> = {};
    if (productId) where.productId = productId;
    if (type) where.type = type;

    const skip = (page - 1) * limit;
    const orderBy: Record<string, string> = { [sort]: order };

    const [adjustments, total] = await Promise.all([
      db.stockAdjustment.findMany({
        where,
        include: {
          product: { select: { id: true, name: true, sku: true, mainImage: true, stock: true } },
        },
        orderBy,
        skip,
        take: limit,
      }),
      db.stockAdjustment.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: adjustments,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Error fetching stock adjustments:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch stock adjustments' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { productId, type, quantity, reason, notes, performedBy } = body;

    if (!productId || !type || !quantity || !reason) {
      return NextResponse.json(
        { success: false, error: 'productId, type, quantity, and reason are required' },
        { status: 400 }
      );
    }

    if (!['increase', 'decrease'].includes(type)) {
      return NextResponse.json(
        { success: false, error: 'Type must be "increase" or "decrease"' },
        { status: 400 }
      );
    }

    const product = await db.product.findUnique({ where: { id: productId } });
    if (!product) {
      return NextResponse.json({ success: false, error: 'Product not found' }, { status: 404 });
    }

    const previousStock = product.stock;
    const newStock = type === 'increase'
      ? previousStock + quantity
      : Math.max(0, previousStock - quantity);

    // Create adjustment, inventory log, and update product stock
    const adjustment = await db.stockAdjustment.create({
      data: {
        productId,
        type,
        quantity,
        reason,
        notes: notes || null,
        performedBy: performedBy || null,
      },
      include: {
        product: { select: { id: true, name: true, sku: true, stock: true } },
      },
    });

    await Promise.all([
      db.inventoryLog.create({
        data: {
          productId,
          type: 'adjustment',
          quantity: type === 'increase' ? quantity : -quantity,
          previousStock,
          newStock,
          reason: `Stock adjustment: ${reason}`,
          referenceId: adjustment.id,
          performedBy: performedBy || null,
        },
      }),
      db.product.update({
        where: { id: productId },
        data: { stock: newStock },
      }),
    ]);

    return NextResponse.json(
      { success: true, data: adjustment, message: 'Stock adjustment created successfully' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating stock adjustment:', error);
    return NextResponse.json({ success: false, error: 'Failed to create stock adjustment' }, { status: 500 });
  }
}
