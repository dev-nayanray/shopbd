import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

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
        shipment: true,
        refund: true,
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
    const { status, comment, updatedBy, trackingNumber } = body;

    if (!status && !trackingNumber) {
      return NextResponse.json({ error: 'status or trackingNumber is required' }, { status: 400 });
    }

    if (status) {
      const validStatuses = ['pending', 'processing', 'confirmed', 'shipped', 'delivered', 'completed', 'refunded', 'cancelled'];
      if (!validStatuses.includes(status)) {
        return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
      }
    }

    const order = await db.order.findUnique({ where: { id } });
    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    // Update order
    const updateData: Record<string, unknown> = {};
    if (status) {
      updateData.status = status;
      if (status === 'shipped') updateData.shippedAt = new Date();
      if (status === 'delivered' || status === 'completed') updateData.deliveredAt = new Date();
      if (status === 'completed') updateData.paymentStatus = 'paid';
    }
    if (trackingNumber) {
      updateData.trackingNumber = trackingNumber;
    }

    const updatedOrder = await db.order.update({
      where: { id },
      data: updateData,
    });

    // Create status history entry if status changed
    if (status) {
      await db.orderStatusHistory.create({
        data: {
          orderId: id,
          status,
          comment: comment || `Order status updated to ${status}`,
          updatedBy: updatedBy || 'admin',
        },
      });
    }

    return NextResponse.json({ order: updatedOrder, message: 'Order updated' });
  } catch (error) {
    console.error('Error updating order:', error);
    return NextResponse.json({ error: 'Failed to update order' }, { status: 500 });
  }
}
