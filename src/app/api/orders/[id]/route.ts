import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const order = await db.order.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            product: { select: { id: true, name: true, slug: true, mainImage: true } },
            variation: { select: { id: true, attributes: true } },
          },
        },
        statusHistory: { orderBy: { createdAt: 'desc' } },
        user: { select: { id: true, name: true, email: true, phone: true } },
      },
    });

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    return NextResponse.json({ order });
  } catch (error) {
    console.error('Error fetching order:', error);
    return NextResponse.json({ error: 'Failed to fetch order' }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { status, comment, updatedBy } = body;

    if (!status) {
      return NextResponse.json({ error: 'status is required' }, { status: 400 });
    }

    const validStatuses = ['pending', 'processing', 'confirmed', 'shipped', 'delivered', 'completed', 'refunded', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }

    const order = await db.order.findUnique({ where: { id } });
    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    // Update order status
    const updateData: Record<string, unknown> = { status };
    if (status === 'shipped') updateData.shippedAt = new Date();
    if (status === 'delivered' || status === 'completed') updateData.deliveredAt = new Date();
    if (status === 'completed') updateData.paymentStatus = 'paid';

    const updatedOrder = await db.order.update({
      where: { id },
      data: updateData,
    });

    // Create status history entry
    await db.orderStatusHistory.create({
      data: {
        orderId: id,
        status,
        comment: comment || `Order status updated to ${status}`,
        updatedBy: updatedBy || 'system',
      },
    });

    return NextResponse.json({ order: updatedOrder, message: 'Order status updated' });
  } catch (error) {
    console.error('Error updating order:', error);
    return NextResponse.json({ error: 'Failed to update order' }, { status: 500 });
  }
}
