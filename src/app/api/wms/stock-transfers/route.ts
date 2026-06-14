import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const status = searchParams.get('status');
    const fromWarehouseId = searchParams.get('fromWarehouseId');
    const toWarehouseId = searchParams.get('toWarehouseId');

    const where: Record<string, unknown> = {};
    if (status) where.status = status;
    if (fromWarehouseId) where.fromWarehouseId = fromWarehouseId;
    if (toWarehouseId) where.toWarehouseId = toWarehouseId;

    const skip = (page - 1) * limit;

    const [transfers, total] = await Promise.all([
      db.stockTransfer.findMany({
        where,
        include: {
          items: true,
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      db.stockTransfer.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: transfers,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Error fetching stock transfers:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch stock transfers' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { fromWarehouseId, toWarehouseId, items, requestedBy, notes, tenantId } = body;

    if (!fromWarehouseId || !toWarehouseId || !items || items.length === 0) {
      return NextResponse.json(
        { success: false, error: 'fromWarehouseId, toWarehouseId, and items are required' },
        { status: 400 }
      );
    }

    if (fromWarehouseId === toWarehouseId) {
      return NextResponse.json(
        { success: false, error: 'Source and destination warehouses must be different' },
        { status: 400 }
      );
    }

    const transferNumber = `XFR-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

    const transfer = await db.stockTransfer.create({
      data: {
        transferNumber,
        fromWarehouseId,
        toWarehouseId,
        requestedBy: requestedBy || null,
        notes: notes || null,
        tenantId: tenantId || null,
        status: 'pending',
        items: {
          create: items.map((item: { productId: string; quantity: number }) => ({
            productId: item.productId,
            quantity: item.quantity,
            receivedQty: 0,
          })),
        },
      },
      include: { items: true },
    });

    return NextResponse.json(
      { success: true, data: transfer, message: 'Stock transfer created successfully' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating stock transfer:', error);
    return NextResponse.json({ success: false, error: 'Failed to create stock transfer' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { transferId, status, approvedBy } = body;

    if (!transferId || !status) {
      return NextResponse.json(
        { success: false, error: 'transferId and status are required' },
        { status: 400 }
      );
    }

    const validStatuses = ['pending', 'in_transit', 'received', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { success: false, error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` },
        { status: 400 }
      );
    }

    const transfer = await db.stockTransfer.findUnique({ where: { id: transferId } });
    if (!transfer) {
      return NextResponse.json({ success: false, error: 'Transfer not found' }, { status: 404 });
    }

    const updateData: Record<string, unknown> = { status };
    if (approvedBy) updateData.approvedBy = approvedBy;
    if (status === 'in_transit') updateData.shippedAt = new Date();
    if (status === 'received') updateData.receivedAt = new Date();

    const updated = await db.stockTransfer.update({
      where: { id: transferId },
      data: updateData,
      include: { items: true },
    });

    return NextResponse.json({
      success: true,
      data: updated,
      message: `Transfer status updated to ${status}`,
    });
  } catch (error) {
    console.error('Error updating stock transfer:', error);
    return NextResponse.json({ success: false, error: 'Failed to update stock transfer' }, { status: 500 });
  }
}
