import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

function parseJsonField(value: string | null | undefined, fallback: any = null) {
  if (!value) return fallback;
  try { return JSON.parse(value); } catch { return fallback; }
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const plan = await db.subscriptionPlan.findUnique({ where: { id } });
    if (!plan) {
      return NextResponse.json({ success: false, error: 'Plan not found' }, { status: 404 });
    }
    return NextResponse.json({
      success: true,
      data: { ...plan, features: parseJsonField(plan.features, []), limits: parseJsonField(plan.limits, {}) },
    });
  } catch (error) {
    console.error('Error fetching plan:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch plan' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();

    const existing = await db.subscriptionPlan.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Plan not found' }, { status: 404 });
    }

    const allowedFields = ['name', 'slug', 'description', 'priceMonthly', 'priceYearly', 'trialDays', 'isActive', 'sortOrder', 'stripePriceIdMonthly', 'stripePriceIdYearly', 'paypalPlanIdMonthly', 'paypalPlanIdYearly'];
    const data: Record<string, unknown> = {};
    for (const field of allowedFields) {
      if (body[field] !== undefined) data[field] = body[field];
    }
    if (body.features) data.features = JSON.stringify(body.features);
    if (body.limits) data.limits = JSON.stringify(body.limits);

    const plan = await db.subscriptionPlan.update({ where: { id }, data });
    return NextResponse.json({ success: true, data: plan });
  } catch (error) {
    console.error('Error updating plan:', error);
    return NextResponse.json({ success: false, error: 'Failed to update plan' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const existing = await db.subscriptionPlan.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Plan not found' }, { status: 404 });
    }

    const subscriptions = await db.tenantSubscription.count({ where: { planId: id, status: { in: ['active', 'trialing'] } } });
    if (subscriptions > 0) {
      return NextResponse.json({ success: false, error: `Cannot delete plan with ${subscriptions} active subscriptions` }, { status: 400 });
    }

    await db.subscriptionPlan.update({ where: { id }, data: { isActive: false } });
    return NextResponse.json({ success: true, data: { message: 'Plan deactivated' } });
  } catch (error) {
    console.error('Error deleting plan:', error);
    return NextResponse.json({ success: false, error: 'Failed to delete plan' }, { status: 500 });
  }
}
