import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, orderId, trackingId } = body;

    const redxBaseUrl = process.env.REDX_BASE_URL || 'https://openapi.redx.com.bd/v1';
    const redxAccessToken = process.env.REDX_ACCESS_TOKEN || '';

    switch (action) {
      case 'create_order': {
        if (!orderId) {
          return NextResponse.json(
            { success: false, error: 'orderId is required' },
            { status: 400 }
          );
        }

        const order = await db.order.findUnique({
          where: { id: orderId },
          include: { items: true },
        });

        if (!order) {
          return NextResponse.json({ success: false, error: 'Order not found' }, { status: 404 });
        }

        const shippingAddress = JSON.parse(order.shippingAddress || '{}');

        // In production, call RedX API
        const redxResponse = {
          tracking_id: `REDX-${Date.now()}`,
          parcel_id: `REDX-P-${Date.now()}`,
          status: 'pending-pickup',
          delivery_charge: 60,
          cod_amount: order.paymentMethod === 'cod' ? order.totalAmount : 0,
        };

        // Update shipment
        const shipment = await db.shipment.findUnique({ where: { orderId } });
        if (shipment) {
          await db.shipment.update({
            where: { id: shipment.id },
            data: {
              trackingId: redxResponse.tracking_id,
              trackingNumber: redxResponse.tracking_id,
              deliveryFee: redxResponse.delivery_charge,
            },
          });
        }

        return NextResponse.json({
          success: true,
          data: redxResponse,
        });
      }

      case 'track': {
        if (!trackingId) {
          return NextResponse.json(
            { success: false, error: 'trackingId is required' },
            { status: 400 }
          );
        }

        // In production, call RedX tracking API
        const trackResponse = {
          tracking_id: trackingId,
          status: 'in_transit',
          status_updates: [
            { status: 'picked_up', time: new Date().toISOString() },
            { status: 'in_transit', time: new Date().toISOString() },
          ],
        };

        // Update shipment tracking
        const shipment = await db.shipment.findFirst({
          where: { trackingId },
        });
        if (shipment) {
          await db.shipmentTrackingUpdate.create({
            data: {
              shipmentId: shipment.id,
              status: 'in_transit',
              description: 'Package in transit via RedX',
              trackedAt: new Date(),
            },
          });
        }

        return NextResponse.json({ success: true, data: trackResponse });
      }

      default:
        return NextResponse.json(
          { success: false, error: 'Invalid action. Use create_order or track' },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('Error with RedX:', error);
    return NextResponse.json({ success: false, error: 'RedX API error' }, { status: 500 });
  }
}
