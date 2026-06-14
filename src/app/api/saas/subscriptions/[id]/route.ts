import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

function parseJsonField(value: string | null | undefined, fallback: any = null) {
  if (!value) return fallback;
  try { return JSON.parse(value); } catch { return fallback; }
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const subscription = await db.tenantSubscription.findUnique({
      where: { id },
      include: {
        tenant: { select: { id: true, name: true, slug: true } },
        invoices: { orderBy: { createdAt: 'desc' } },
        usageRecords: true,
      },
    });

    if (!subscription) {
      return NextResponse.json({ success: false, error: 'Subscription not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: subscription });
  } catch (error) {
    console.error('Error fetching subscription:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch subscription' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { planId, action } = body;

    const subscription = await db.tenantSubscription.findUnique({
      where: { id },
      include: { tenant: true },
    });

    if (!subscription) {
      return NextResponse.json({ success: false, error: 'Subscription not found' }, { status: 404 });
    }

    if (action === 'cancel' || body.status === 'canceled') {
      return NextResponse.json({ success: false, error: 'Use the /cancel endpoint to cancel subscriptions' }, { status: 400 });
    }

    if (planId) {
      const newPlan = await db.subscriptionPlan.findUnique({ where: { id: planId } });
      if (!newPlan) {
        return NextResponse.json({ success: false, error: 'New plan not found' }, { status: 404 });
      }

      const currentPlan = await db.subscriptionPlan.findUnique({ where: { id: subscription.planId } });
      const isUpgrade = newPlan.priceMonthly > (currentPlan?.priceMonthly ?? 0);

      const updated = await db.tenantSubscription.update({
        where: { id },
        data: {
          planId,
          status: 'active',
        },
      });

      await db.tenant.update({
        where: { id: subscription.tenantId },
        data: { plan: newPlan.slug },
      });

      await db.auditLog.create({
        data: {
          action: isUpgrade ? 'subscription.upgraded' : 'subscription.downgraded',
          entity: 'TenantSubscription',
          entityId: id,
          oldValues: JSON.stringify({ planId: subscription.planId }),
          newValues: JSON.stringify({ planId }),
        },
      });

      return NextResponse.json({ success: true, data: { subscription: updated, changeType: isUpgrade ? 'upgrade' : 'downgrade' } });
    }

    const updated = await db.tenantSubscription.update({
      where: { id },
      data: { status: body.status || undefined },
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error('Error updating subscription:', error);
    return NextResponse.json({ success: false, error: 'Failed to update subscription' }, { status: 500 });
  }
}
