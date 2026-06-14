import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const status = searchParams.get('status');
    const warehouseId = searchParams.get('warehouseId');

    const where: Record<string, unknown> = {};
    if (status) where.status = status;
    if (warehouseId) where.warehouseId = warehouseId;

    const skip = (page - 1) * limit;

    const [packOrders, total] = await Promise.all([
      db.packOrder.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      db.packOrder.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: packOrders,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Error fetching pack orders:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch pack orders' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { warehouseId, orderId, tenantId } = body;

    if (!warehouseId) {
      return NextResponse.json(
        { success: false, error: 'warehouseId is required' },
        { status: 400 }
      );
    }

    const packOrder = await db.packOrder.create({
      data: {
        warehouseId,
        orderId: orderId || null,
        tenantId: tenantId || null,
        status: 'pending',
      },
    });

    return NextResponse.json(
      { success: true, data: packOrder, message: 'Pack order created successfully' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating pack order:', error);
    return NextResponse.json({ success: false, error: 'Failed to create pack order' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { packOrderId, status, packedBy, weight, dimensions, trackingNumber } = body;

    if (!packOrderId || !status) {
      return NextResponse.json(
        { success: false, error: 'packOrderId and status are required' },
        { status: 400 }
      );
    }

    const validStatuses = ['pending', 'packing', 'packed', 'shipped'];
    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { success: false, error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` },
        { status: 400 }
      );
    }

    const packOrder = await db.packOrder.findUnique({ where: { id: packOrderId } });
    if (!packOrder) {
      return NextResponse.json({ success: false, error: 'Pack order not found' }, { status: 404 });
    }

    const updateData: Record<string, unknown> = { status };
    if (packedBy) updateData.packedBy = packedBy;
    if (weight !== undefined) updateData.weight = weight;
    if (dimensions) updateData.dimensions = JSON.stringify(dimensions);
    if (trackingNumber) updateData.trackingNumber = trackingNumber;

    const updated = await db.packOrder.update({
      where: { id: packOrderId },
      data: updateData,
    });

    return NextResponse.json({
      success: true,
      data: updated,
      message: `Pack order status updated to ${status}`,
    });
  } catch (error) {
    console.error('Error updating pack order:', error);
    return NextResponse.json({ success: false, error: 'Failed to update pack order' }, { status: 500 });
  }
}
