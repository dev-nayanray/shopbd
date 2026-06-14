import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { immediate, reason } = body;

    const subscription = await db.tenantSubscription.findUnique({ where: { id } });
    if (!subscription) {
      return NextResponse.json({ success: false, error: 'Subscription not found' }, { status: 404 });
    }

    if (subscription.status === 'canceled') {
      return NextResponse.json({ success: false, error: 'Subscription is already canceled' }, { status: 400 });
    }

    const now = new Date();
    const data: Record<string, unknown> = {
      canceledAt: now,
      status: 'canceled',
    };

    if (immediate) {
      data.endsAt = now;
    } else {
      data.endsAt = subscription.currentPeriodEnd;
    }

    const updated = await db.tenantSubscription.update({ where: { id }, data });

    await db.auditLog.create({
      data: {
        action: 'subscription.canceled',
        entity: 'TenantSubscription',
        entityId: id,
        newValues: JSON.stringify({ immediate, reason: reason || null, endsAt: data.endsAt }),
      },
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error('Error canceling subscription:', error);
    return NextResponse.json({ success: false, error: 'Failed to cancel subscription' }, { status: 500 });
  }
}
