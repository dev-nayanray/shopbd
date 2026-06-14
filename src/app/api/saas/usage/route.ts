import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const subscriptionId = searchParams.get('subscriptionId');
    const tenantId = searchParams.get('tenantId');
    const metric = searchParams.get('metric');
    const period = searchParams.get('period');

    if (!subscriptionId && !tenantId) {
      return NextResponse.json({ success: false, error: 'subscriptionId or tenantId is required' }, { status: 400 });
    }

    let subId = subscriptionId;
    if (!subId && tenantId) {
      const sub = await db.tenantSubscription.findUnique({ where: { tenantId } });
      if (!sub) {
        return NextResponse.json({ success: false, error: 'No subscription found for this tenant' }, { status: 404 });
      }
      subId = sub.id;
    }

    const where: Record<string, unknown> = { subscriptionId: subId };
    if (metric) where.metric = metric;
    if (period) where.period = period;

    const records = await db.usageRecord.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ success: true, data: records });
  } catch (error) {
    console.error('Error fetching usage records:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch usage records' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { subscriptionId, metric, value, period } = body;

    if (!subscriptionId || !metric || value === undefined || !period) {
      return NextResponse.json({ success: false, error: 'subscriptionId, metric, value, and period are required' }, { status: 400 });
    }

    const subscription = await db.tenantSubscription.findUnique({ where: { id: subscriptionId } });
    if (!subscription) {
      return NextResponse.json({ success: false, error: 'Subscription not found' }, { status: 404 });
    }

    const record = await db.usageRecord.upsert({
      where: { subscriptionId_metric_period: { subscriptionId, metric, period } },
      update: { value },
      create: { subscriptionId, metric, value, period },
    });

    return NextResponse.json({ success: true, data: record }, { status: 201 });
  } catch (error) {
    console.error('Error recording usage:', error);
    return NextResponse.json({ success: false, error: 'Failed to record usage' }, { status: 500 });
  }
}
