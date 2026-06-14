import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

function parseJsonField(value: string | null | undefined, fallback: unknown = null) {
  if (!value) return fallback;
  try { return JSON.parse(value); } catch { return fallback; }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ orderId: string }> }
) {
  try {
    const { orderId } = await params;

    const order = await db.order.findUnique({
      where: { id: orderId },
      include: {
        items: { include: { product: { select: { name: true, weight: true } } } },
        shipment: { include: { trackingUpdates: { take: 1, orderBy: { trackedAt: 'desc' } } } },
      },
    });

    if (!order) {
      return NextResponse.json({ success: false, error: 'Order not found' }, { status: 404 });
    }

    if (!order.shipment) {
      return NextResponse.json({ success: false, error: 'No shipment found for this order' }, { status: 404 });
    }

    const shippingAddress = parseJsonField(order.shippingAddress, {});
    const billingAddress = parseJsonField(order.billingAddress, {});
    const senderInfo = parseJsonField(order.shipment.senderInfo, {});
    const receiverInfo = parseJsonField(order.shipment.receiverInfo, {});

    // Generate shipping label data
    const label = {
      orderNumber: order.orderNumber,
      trackingNumber: order.shipment.trackingNumber,
      provider: order.shipment.provider,
      status: order.shipment.status,

      sender: senderInfo || {
        name: 'ShopBD',
        address: 'Gulshan-2, Dhaka 1212',
        phone: '+880 1700-000000',
        email: 'support@shopbd.com',
      },

      receiver: receiverInfo || {
        name: `${(shippingAddress as Record<string, string>).firstName || ''} ${(shippingAddress as Record<string, string>).lastName || ''}`.trim() || 'Customer',
        address: (shippingAddress as Record<string, string>).street || '',
        city: (shippingAddress as Record<string, string>).city || '',
        state: (shippingAddress as Record<string, string>).state || '',
        zipCode: (shippingAddress as Record<string, string>).zipCode || '',
        phone: (shippingAddress as Record<string, string>).phone || '',
      },

      items: order.items.map((item) => ({
        name: item.productName,
        quantity: item.quantity,
        weight: item.product?.weight || null,
      })),

      totalWeight: order.shipment.weight || order.items.reduce((sum, item) => sum + (item.product?.weight || 0) * item.quantity, 0),
      codAmount: order.shipment.codAmount,
      deliveryFee: order.shipment.deliveryFee,
      totalAmount: order.totalAmount,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,

      createdAt: order.createdAt,
      shippedAt: order.shipment.shippedAt,
      estimatedDelivery: order.shipment.estimatedDelivery,
    };

    return NextResponse.json({
      success: true,
      data: label,
    });
  } catch (error) {
    console.error('Error generating shipping label:', error);
    return NextResponse.json({ success: false, error: 'Failed to generate shipping label' }, { status: 500 });
  }
}
