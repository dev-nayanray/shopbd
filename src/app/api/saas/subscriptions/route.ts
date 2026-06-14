import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { tenantId, planId, billingPeriod, stripeSubscriptionId, stripeCustomerId } = body;

    if (!tenantId || !planId) {
      return NextResponse.json({ success: false, error: 'tenantId and planId are required' }, { status: 400 });
    }

    const tenant = await db.tenant.findUnique({ where: { id: tenantId } });
    if (!tenant) {
      return NextResponse.json({ success: false, error: 'Tenant not found' }, { status: 404 });
    }

    const plan = await db.subscriptionPlan.findUnique({ where: { id: planId } });
    if (!plan) {
      return NextResponse.json({ success: false, error: 'Plan not found' }, { status: 404 });
    }

    const existingSub = await db.tenantSubscription.findUnique({ where: { tenantId } });
    if (existingSub) {
      return NextResponse.json({ success: false, error: 'Tenant already has a subscription. Use upgrade/downgrade instead.' }, { status: 409 });
    }

    const now = new Date();
    const periodEnd = new Date(now);
    if (billingPeriod === 'yearly') {
      periodEnd.setFullYear(periodEnd.getFullYear() + 1);
    } else {
      periodEnd.setMonth(periodEnd.getMonth() + 1);
    }

    const trialEndsAt = plan.trialDays > 0 ? new Date(now.getTime() + plan.trialDays * 86400000) : null;

    const subscription = await db.tenantSubscription.create({
      data: {
        tenantId,
        planId,
        status: trialEndsAt ? 'trialing' : 'active',
        currentPeriodStart: now,
        currentPeriodEnd: periodEnd,
        trialEndsAt,
        stripeSubscriptionId: stripeSubscriptionId || null,
        stripeCustomerId: stripeCustomerId || null,
      },
    });

    await db.tenant.update({
      where: { id: tenantId },
      data: { plan: plan.slug },
    });

    return NextResponse.json({ success: true, data: subscription }, { status: 201 });
  } catch (error) {
    console.error('Error creating subscription:', error);
    return NextResponse.json({ success: false, error: 'Failed to create subscription' }, { status: 500 });
  }
}
