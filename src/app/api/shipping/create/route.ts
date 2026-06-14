import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { orderId, provider, senderInfo, receiverInfo, weight, codAmount, deliveryFee } = body;

    if (!orderId || !provider) {
      return NextResponse.json(
        { success: false, error: 'orderId and provider are required' },
        { status: 400 }
      );
    }

    const validProviders = ['pathao', 'steadfast', 'redx', 'manual'];
    if (!validProviders.includes(provider)) {
      return NextResponse.json(
        { success: false, error: `Invalid provider. Must be: ${validProviders.join(', ')}` },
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

    // Check if shipment already exists
    const existingShipment = await db.shipment.findUnique({
      where: { orderId },
    });
    if (existingShipment) {
      return NextResponse.json(
        { success: false, error: 'Shipment already exists for this order' },
        { status: 400 }
      );
    }

    // Generate tracking number
    const trackingPrefix = provider.toUpperCase().slice(0, 3);
    const trackingNumber = `${trackingPrefix}-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

    const shipment = await db.shipment.create({
      data: {
        orderId,
        provider,
        trackingNumber,
        status: 'pending',
        weight: weight || null,
        codAmount: codAmount || (order.paymentMethod === 'cod' ? order.totalAmount : null),
        deliveryFee: deliveryFee || null,
        senderInfo: senderInfo ? JSON.stringify(senderInfo) : null,
        receiverInfo: receiverInfo ? JSON.stringify(receiverInfo) : null,
      },
    });

    // Update order with tracking info
    await db.order.update({
      where: { id: orderId },
      data: {
        trackingNumber,
        shippingMethod: provider,
      },
    });

    // Create initial tracking update
    await db.shipmentTrackingUpdate.create({
      data: {
        shipmentId: shipment.id,
        status: 'pending',
        description: 'Shipment created',
        trackedAt: new Date(),
      },
    });

    // Create order status history
    await db.orderStatusHistory.create({
      data: {
        orderId,
        status: 'confirmed',
        comment: `Shipment created via ${provider}. Tracking: ${trackingNumber}`,
        updatedBy: 'system',
      },
    });

    // Provider-specific integration
    let providerResponse: Record<string, unknown> = {};
    switch (provider) {
      case 'pathao': {
        // In production, call Pathao API
        providerResponse = {
          message: 'Pathao order will be created separately via /api/shipping/pathao',
          trackingNumber,
        };
        break;
      }
      case 'steadfast': {
        providerResponse = {
          message: 'SteadFast order will be created separately via /api/shipping/steadfast',
          trackingNumber,
        };
        break;
      }
      case 'redx': {
        providerResponse = {
          message: 'RedX order will be created separately via /api/shipping/redx',
          trackingNumber,
        };
        break;
      }
      case 'manual': {
        providerResponse = {
          message: 'Manual shipment created',
          trackingNumber,
        };
        break;
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        shipment,
        providerResponse,
      },
      message: 'Shipment created successfully',
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating shipment:', error);
    return NextResponse.json({ success: false, error: 'Failed to create shipment' }, { status: 500 });
  }
}
