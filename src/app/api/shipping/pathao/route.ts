import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, orderId, cityId, zoneId, areaId, storeId, orderData } = body;

    const pathaoBaseUrl = process.env.PATHAO_BASE_URL || 'https://api-hermes.pathao.com';
    const pathaoClientId = process.env.PATHAO_CLIENT_ID || '';
    const pathaoClientSecret = process.env.PATHAO_CLIENT_SECRET || '';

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

        // In production, call Pathao API
        const pathaoResponse = {
          consignment_id: `PATHAO-${Date.now()}`,
          order_type: order.paymentMethod === 'cod' ? 1 : 2, // 1=COD, 2=Non-COD
          delivery_fee: 60,
          cod_amount: order.paymentMethod === 'cod' ? order.totalAmount : 0,
          status: 1, // 1=pending
          tracking_code: `PT-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
        };

        // Update shipment if exists
        const shipment = await db.shipment.findUnique({ where: { orderId } });
        if (shipment) {
          await db.shipment.update({
            where: { id: shipment.id },
            data: {
              trackingId: String(pathaoResponse.consignment_id),
              trackingNumber: pathaoResponse.tracking_code,
              deliveryFee: pathaoResponse.delivery_fee,
            },
          });
        }

        return NextResponse.json({
          success: true,
          data: pathaoResponse,
        });
      }

      case 'get_cities': {
        // In production, fetch from Pathao API
        const cities = [
          { city_id: 1, city_name: 'Dhaka' },
          { city_id: 2, city_name: 'Chittagong' },
          { city_id: 3, city_name: 'Sylhet' },
          { city_id: 4, city_name: 'Rajshahi' },
          { city_id: 5, city_name: 'Khulna' },
          { city_id: 6, city_name: 'Barisal' },
          { city_id: 7, city_name: 'Rangpur' },
          { city_id: 8, city_name: 'Mymensingh' },
          { city_id: 9, city_name: 'Comilla' },
          { city_id: 10, city_name: 'Gazipur' },
        ];

        return NextResponse.json({ success: true, data: cities });
      }

      case 'get_zones': {
        if (!cityId) {
          return NextResponse.json(
            { success: false, error: 'cityId is required' },
            { status: 400 }
          );
        }

        // In production, fetch from Pathao API
        const zones = [
          { zone_id: 1, zone_name: 'Zone 1 - Central' },
          { zone_id: 2, zone_name: 'Zone 2 - North' },
          { zone_id: 3, zone_name: 'Zone 3 - South' },
          { zone_id: 4, zone_name: 'Zone 4 - East' },
          { zone_id: 5, zone_name: 'Zone 5 - West' },
        ];

        return NextResponse.json({ success: true, data: zones });
      }

      case 'get_areas': {
        if (!zoneId) {
          return NextResponse.json(
            { success: false, error: 'zoneId is required' },
            { status: 400 }
          );
        }

        const areas = [
          { area_id: 1, area_name: 'Area 1' },
          { area_id: 2, area_name: 'Area 2' },
          { area_id: 3, area_name: 'Area 3' },
        ];

        return NextResponse.json({ success: true, data: areas });
      }

      default:
        return NextResponse.json(
          { success: false, error: 'Invalid action. Use create_order, get_cities, get_zones, or get_areas' },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('Error with Pathao:', error);
    return NextResponse.json({ success: false, error: 'Pathao API error' }, { status: 500 });
  }
}
