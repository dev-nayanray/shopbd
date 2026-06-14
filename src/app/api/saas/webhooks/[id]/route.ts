import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

function parseJsonField(value: string | null | undefined, fallback: any = null) {
  if (!value) return fallback;
  try { return JSON.parse(value); } catch { return fallback; }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();

    const existing = await db.webhook.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Webhook not found' }, { status: 404 });
    }

    const data: Record<string, unknown> = {};
    if (body.url !== undefined) data.url = body.url;
    if (body.events) data.events = JSON.stringify(body.events);
    if (body.isActive !== undefined) data.isActive = body.isActive;

    const webhook = await db.webhook.update({ where: { id }, data });
    return NextResponse.json({ success: true, data: { ...webhook, events: parseJsonField(webhook.events, []) } });
  } catch (error) {
    console.error('Error updating webhook:', error);
    return NextResponse.json({ success: false, error: 'Failed to update webhook' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const existing = await db.webhook.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Webhook not found' }, { status: 404 });
    }

    await db.webhook.delete({ where: { id } });
    return NextResponse.json({ success: true, data: { message: 'Webhook deleted' } });
  } catch (error) {
    console.error('Error deleting webhook:', error);
    return NextResponse.json({ success: false, error: 'Failed to delete webhook' }, { status: 500 });
  }
}
