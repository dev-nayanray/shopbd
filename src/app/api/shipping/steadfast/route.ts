import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, orderId, consignmentId } = body;

    const steadfastBaseUrl = process.env.STEADFAST_BASE_URL || 'https://portal.packstead.com/api';
    const steadfastApiKey = process.env.STEADFAST_API_KEY || '';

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

        // In production, call SteadFast API
        const steadfastResponse = {
          consignment_id: `SF-${Date.now()}`,
          tracking_code: `SF-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
          status: 'in_review',
          invoice: order.orderNumber,
          cod_amount: order.paymentMethod === 'cod' ? order.totalAmount : 0,
          delivery_charge: 60,
        };

        // Update shipment
        const shipment = await db.shipment.findUnique({ where: { orderId } });
        if (shipment) {
          await db.shipment.update({
            where: { id: shipment.id },
            data: {
              trackingId: String(steadfastResponse.consignment_id),
              trackingNumber: steadfastResponse.tracking_code,
              deliveryFee: steadfastResponse.delivery_charge,
            },
          });
        }

        return NextResponse.json({
          success: true,
          data: steadfastResponse,
        });
      }

      case 'track': {
        if (!consignmentId) {
          return NextResponse.json(
            { success: false, error: 'consignmentId is required' },
            { status: 400 }
          );
        }

        // In production, call SteadFast tracking API
        const trackResponse = {
          consignment_id: consignmentId,
          status: 'in_transit',
          status_updates: [
            { status: 'picked_up', time: new Date().toISOString(), location: 'Dhaka Hub' },
            { status: 'in_transit', time: new Date().toISOString(), location: 'In Transit' },
          ],
        };

        // Update shipment tracking
        const shipment = await db.shipment.findFirst({
          where: { trackingId: consignmentId },
        });
        if (shipment) {
          await db.shipmentTrackingUpdate.create({
            data: {
              shipmentId: shipment.id,
              status: trackResponse.status,
              location: 'Dhaka Hub',
              description: 'Package in transit',
              trackedAt: new Date(),
            },
          });

          await db.shipment.update({
            where: { id: shipment.id },
            data: { status: trackResponse.status === 'in_transit' ? 'in_transit' : shipment.status },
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
    console.error('Error with SteadFast:', error);
    return NextResponse.json({ success: false, error: 'SteadFast API error' }, { status: 500 });
  }
}
