import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

function parseJsonField(value: string | null | undefined, fallback: unknown = null) {
  if (!value) return fallback;
  try { return JSON.parse(value); } catch { return fallback; }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ trackingNumber: string }> }
) {
  try {
    const { trackingNumber } = await params;

    const shipment = await db.shipment.findFirst({
      where: { trackingNumber },
      include: {
        order: {
          select: {
            id: true,
            orderNumber: true,
            status: true,
            totalAmount: true,
            paymentMethod: true,
            paymentStatus: true,
          },
        },
        trackingUpdates: {
          orderBy: { trackedAt: 'desc' },
        },
      },
    });

    if (!shipment) {
      return NextResponse.json(
        { success: false, error: 'Shipment not found with this tracking number' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        trackingNumber: shipment.trackingNumber,
        provider: shipment.provider,
        status: shipment.status,
        weight: shipment.weight,
        codAmount: shipment.codAmount,
        deliveryFee: shipment.deliveryFee,
        senderInfo: parseJsonField(shipment.senderInfo),
        receiverInfo: parseJsonField(shipment.receiverInfo),
        labelUrl: shipment.labelUrl,
        estimatedDelivery: shipment.estimatedDelivery,
        shippedAt: shipment.shippedAt,
        deliveredAt: shipment.deliveredAt,
        order: shipment.order,
        trackingUpdates: shipment.trackingUpdates,
        createdAt: shipment.createdAt,
        updatedAt: shipment.updatedAt,
      },
    });
  } catch (error) {
    console.error('Error tracking shipment:', error);
    return NextResponse.json({ success: false, error: 'Failed to track shipment' }, { status: 500 });
  }
}
