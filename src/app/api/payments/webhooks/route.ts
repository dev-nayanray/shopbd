import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// In-memory storage for webhook endpoints (in production, use database)
interface WebhookEndpoint {
  id: string;
  url: string;
  gateway: string;
  events: string[];
  enabled: boolean;
  lastDelivery: string | null;
  successRate: number;
  createdAt: string;
}

interface WebhookDelivery {
  id: string;
  webhookId: string;
  eventType: string;
  statusCode: number;
  requestPayload: string;
  responsePayload: string | null;
  duration: number;
  success: boolean;
  createdAt: string;
}

let webhookEndpoints: WebhookEndpoint[] = [
  {
    id: 'wh-1',
    url: 'https://api.shopbd.com/webhooks/stripe',
    gateway: 'stripe',
    events: ['payment.completed', 'payment.failed'],
    enabled: true,
    lastDelivery: new Date().toISOString(),
    successRate: 98.5,
    createdAt: '2024-12-01T00:00:00Z',
  },
  {
    id: 'wh-2',
    url: 'https://api.shopbd.com/webhooks/bkash',
    gateway: 'bkash',
    events: ['payment.completed', 'payment.refunded'],
    enabled: true,
    lastDelivery: new Date(Date.now() - 3600000).toISOString(),
    successRate: 95.2,
    createdAt: '2024-12-01T00:00:00Z',
  },
  {
    id: 'wh-3',
    url: 'https://api.shopbd.com/webhooks/sslcommerz',
    gateway: 'sslcommerz',
    events: ['payment.completed'],
    enabled: false,
    lastDelivery: new Date(Date.now() - 86400000 * 5).toISOString(),
    successRate: 87.3,
    createdAt: '2024-11-15T00:00:00Z',
  },
];

const webhookDeliveries: WebhookDelivery[] = [
  {
    id: 'del-1',
    webhookId: 'wh-1',
    eventType: 'payment.completed',
    statusCode: 200,
    requestPayload: '{"event":"payment.completed","paymentId":"pay_123","amount":5000}',
    responsePayload: '{"received":true}',
    duration: 245,
    success: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'del-2',
    webhookId: 'wh-1',
    eventType: 'payment.failed',
    statusCode: 500,
    requestPayload: '{"event":"payment.failed","paymentId":"pay_456","reason":"insufficient_funds"}',
    responsePayload: '{"error":"Internal server error"}',
    duration: 1200,
    success: false,
    createdAt: new Date(Date.now() - 7200000).toISOString(),
  },
  {
    id: 'del-3',
    webhookId: 'wh-2',
    eventType: 'payment.completed',
    statusCode: 200,
    requestPayload: '{"event":"payment.completed","paymentId":"pay_789","amount":2500}',
    responsePayload: '{"received":true}',
    duration: 180,
    success: true,
    createdAt: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: 'del-4',
    webhookId: 'wh-2',
    eventType: 'payment.refunded',
    statusCode: 200,
    requestPayload: '{"event":"payment.refunded","paymentId":"pay_012","refundAmount":1000}',
    responsePayload: '{"received":true}',
    duration: 320,
    success: true,
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
];

export async function GET() {
  try {
    // Try to get webhook logs from database
    let dbLogs: unknown[] = [];
    try {
      dbLogs = await db.paymentWebhookLog.findMany({
        orderBy: { createdAt: 'desc' },
        take: 20,
      });
    } catch {
      // Table might not have data, use mock
    }

    return NextResponse.json({
      success: true,
      data: {
        endpoints: webhookEndpoints,
        deliveries: webhookDeliveries,
        dbLogs,
      },
    });
  } catch (error) {
    console.error('Error fetching webhooks:', error);
    return NextResponse.json({
      success: true,
      data: { endpoints: webhookEndpoints, deliveries: webhookDeliveries },
    });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action } = body;

    if (action === 'retry') {
      const { deliveryId, webhookId } = body;
      if (!deliveryId || !webhookId) {
        return NextResponse.json({ success: false, error: 'deliveryId and webhookId required' }, { status: 400 });
      }

      // Simulate retry
      const delivery = webhookDeliveries.find((d) => d.id === deliveryId);
      if (!delivery) {
        return NextResponse.json({ success: false, error: 'Delivery not found' }, { status: 404 });
      }

      const success = Math.random() > 0.3;
      const newDelivery: WebhookDelivery = {
        id: `del-${Date.now()}`,
        webhookId,
        eventType: delivery.eventType,
        statusCode: success ? 200 : 500,
        requestPayload: delivery.requestPayload,
        responsePayload: success ? '{"received":true}' : '{"error":"Still failing"}',
        duration: Math.floor(Math.random() * 800) + 100,
        success,
        createdAt: new Date().toISOString(),
      };

      webhookDeliveries.unshift(newDelivery);

      return NextResponse.json({
        success: true,
        data: newDelivery,
        message: success ? 'Retry successful' : 'Retry failed',
      });
    }

    // Add new webhook
    const { url, gateway, events } = body;
    if (!url || !gateway || !events || events.length === 0) {
      return NextResponse.json(
        { success: false, error: 'url, gateway, and events are required' },
        { status: 400 }
      );
    }

    const newEndpoint: WebhookEndpoint = {
      id: `wh-${Date.now()}`,
      url,
      gateway,
      events,
      enabled: true,
      lastDelivery: null,
      successRate: 100,
      createdAt: new Date().toISOString(),
    };

    webhookEndpoints.push(newEndpoint);

    return NextResponse.json({
      success: true,
      data: newEndpoint,
      message: 'Webhook endpoint added',
    });
  } catch (error) {
    console.error('Error processing webhook action:', error);
    return NextResponse.json({ success: false, error: 'Webhook action failed' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ success: false, error: 'Webhook ID required' }, { status: 400 });
    }

    webhookEndpoints = webhookEndpoints.filter((ep) => ep.id !== id);

    return NextResponse.json({ success: true, message: 'Webhook deleted' });
  } catch (error) {
    console.error('Error deleting webhook:', error);
    return NextResponse.json({ success: false, error: 'Failed to delete webhook' }, { status: 500 });
  }
}
