import { randomBytes } from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

function parseJsonField(value: string | null | undefined, fallback: any = null) {
  if (!value) return fallback;
  try { return JSON.parse(value); } catch { return fallback; }
}

export async function GET(request: NextRequest) {
  try {
    const tenantId = request.headers.get('x-tenant-id') || new URL(request.url).searchParams.get('tenantId');
    if (!tenantId) {
      return NextResponse.json({ success: false, error: 'Tenant ID is required' }, { status: 400 });
    }

    const webhooks = await db.webhook.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' },
      include: { _count: { select: { deliveries: true } } },
    });

    const enriched = webhooks.map(w => ({
      ...w,
      events: parseJsonField(w.events, []),
      deliveryCount: w._count.deliveries,
    }));

    return NextResponse.json({ success: true, data: enriched });
  } catch (error) {
    console.error('Error listing webhooks:', error);
    return NextResponse.json({ success: false, error: 'Failed to list webhooks' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const tenantId = request.headers.get('x-tenant-id') || new URL(request.url).searchParams.get('tenantId');
    if (!tenantId) {
      return NextResponse.json({ success: false, error: 'Tenant ID is required' }, { status: 400 });
    }

    const body = await request.json();
    const { url, events, isActive } = body;

    if (!url || !events || !Array.isArray(events) || events.length === 0) {
      return NextResponse.json({ success: false, error: 'url and events (array) are required' }, { status: 400 });
    }

    const secret = `whsec_${randomBytes(24).toString('hex')}`;

    const webhook = await db.webhook.create({
      data: {
        tenantId,
        url,
        events: JSON.stringify(events),
        secret,
        isActive: isActive !== undefined ? isActive : true,
      },
    });

    return NextResponse.json({
      success: true,
      data: { ...webhook, events: parseJsonField(webhook.events, []) },
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating webhook:', error);
    return NextResponse.json({ success: false, error: 'Failed to create webhook' }, { status: 500 });
  }
}
