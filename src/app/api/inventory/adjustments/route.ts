import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const productId = searchParams.get('productId') || '';
    const warehouseId = searchParams.get('warehouseId') || '';
    const type = searchParams.get('type') || '';
    const status = searchParams.get('status') || '';
    const sort = searchParams.get('sort') || 'createdAt';
    const order = searchParams.get('order') || 'desc';

    const where: Record<string, unknown> = {};
    if (productId) where.productId = productId;
    if (warehouseId) where.warehouseId = warehouseId;
    if (type) where.type = type;
    if (status) where.status = status;

    const skip = (page - 1) * limit;
    const orderBy: Record<string, string> = { [sort]: order };

    const [adjustments, total] = await Promise.all([
      db.stockAdjustment.findMany({
        where,
        include: {
          product: { select: { id: true, name: true, sku: true, mainImage: true, stock: true } },
          warehouse: { select: { id: true, name: true, code: true } },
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
    const { productId, warehouseId, type, quantity, reason, notes, performedBy } = body;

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

    const adjustment = await db.stockAdjustment.create({
      data: {
        productId,
        warehouseId: warehouseId || null,
        type,
        quantity,
        reason,
        notes: notes || null,
        status: 'pending',
        performedBy: performedBy || null,
      },
      include: {
        product: { select: { id: true, name: true, sku: true, stock: true } },
        warehouse: { select: { id: true, name: true, code: true } },
      },
    });

    // Auto-approve: update stock immediately
    await Promise.all([
      db.stockAdjustment.update({
        where: { id: adjustment.id },
        data: { status: 'approved' },
      }),
      db.inventoryLog.create({
        data: {
          productId,
          warehouseId: warehouseId || null,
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
      { success: true, data: { ...adjustment, status: 'approved' }, message: 'Stock adjustment created and approved successfully' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating stock adjustment:', error);
    return NextResponse.json({ success: false, error: 'Failed to create stock adjustment' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, status } = body;

    if (!id || !status) {
      return NextResponse.json(
        { success: false, error: 'id and status are required' },
        { status: 400 }
      );
    }

    if (!['approved', 'rejected'].includes(status)) {
      return NextResponse.json(
        { success: false, error: 'Status must be "approved" or "rejected"' },
        { status: 400 }
      );
    }

    const adjustment = await db.stockAdjustment.findUnique({
      where: { id },
      include: { product: { select: { id: true, stock: true } } },
    });

    if (!adjustment) {
      return NextResponse.json({ success: false, error: 'Adjustment not found' }, { status: 404 });
    }

    if (adjustment.status !== 'pending') {
      return NextResponse.json({ success: false, error: 'Only pending adjustments can be approved/rejected' }, { status: 400 });
    }

    const updated = await db.stockAdjustment.update({
      where: { id },
      data: { status },
      include: {
        product: { select: { id: true, name: true, sku: true, stock: true } },
        warehouse: { select: { id: true, name: true, code: true } },
      },
    });

    if (status === 'approved') {
      const previousStock = adjustment.product.stock;
      const newStock = adjustment.type === 'increase'
        ? previousStock + adjustment.quantity
        : Math.max(0, previousStock - adjustment.quantity);

      await Promise.all([
        db.product.update({
          where: { id: adjustment.productId },
          data: { stock: newStock },
        }),
        db.inventoryLog.create({
          data: {
            productId: adjustment.productId,
            warehouseId: adjustment.warehouseId || null,
            type: 'adjustment',
            quantity: adjustment.type === 'increase' ? adjustment.quantity : -adjustment.quantity,
            previousStock,
            newStock,
            reason: `Approved adjustment: ${adjustment.reason}`,
            referenceId: adjustment.id,
          },
        }),
      ]);
    }

    return NextResponse.json({ success: true, data: updated, message: `Adjustment ${status}` });
  } catch (error) {
    console.error('Error updating stock adjustment:', error);
    return NextResponse.json({ success: false, error: 'Failed to update stock adjustment' }, { status: 500 });
  }
}
