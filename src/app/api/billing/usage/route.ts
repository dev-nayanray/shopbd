import { NextRequest, NextResponse } from 'next/server';
import { recordUsage, getUsageAggregates, aggregateUsage, checkBillingThresholds, type BillingThresholdAlert } from '@/lib/billing';
import { db } from '@/lib/db';
import { observability } from '@/lib/observability';

/**
 * GET /api/billing/usage
 * Get usage metering data and aggregates.
 *
 * Query params:
 *   - subscriptionId (required)
 *   - period (required for aggregates)
 *   - metric (optional — filter to a specific metric)
 *   - view: 'records' | 'aggregates' | 'thresholds' (default: 'aggregates')
 */
export async function GET(request: NextRequest) {
  const startTime = Date.now();

  try {
    const { searchParams } = new URL(request.url);
    const subscriptionId = searchParams.get('subscriptionId');
    const tenantId = searchParams.get('tenantId');
    const period = searchParams.get('period');
    const metric = searchParams.get('metric');
    const view = searchParams.get('view') || 'aggregates';

    // Resolve subscriptionId from tenantId if needed
    let subId = subscriptionId;
    if (!subId && tenantId) {
      const sub = await db.tenantSubscription.findUnique({ where: { tenantId } });
      if (!sub) {
        return NextResponse.json(
          { success: false, error: 'No subscription found for this tenant' },
          { status: 404 },
        );
      }
      subId = sub.id;
    }

    if (!subId) {
      return NextResponse.json(
        { success: false, error: 'subscriptionId or tenantId is required' },
        { status: 400 },
      );
    }

    const currentPeriod = period || `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`;

    const validViews = ['records', 'aggregates', 'thresholds'];
    if (!validViews.includes(view)) {
      return NextResponse.json(
        { success: false, error: `view must be one of: ${validViews.join(', ')}` },
        { status: 400 },
      );
    }

    let data: unknown;

    switch (view) {
      case 'records': {
        const where: Record<string, unknown> = { subscriptionId: subId, period: currentPeriod };
        if (metric) where.metric = metric;

        const records = await db.usageRecord.findMany({
          where,
          orderBy: { createdAt: 'desc' },
        });

        data = records;
        break;
      }

      case 'aggregates': {
        if (metric) {
          data = await aggregateUsage(subId, metric, currentPeriod);
        } else {
          data = await getUsageAggregates(subId, currentPeriod);
        }
        break;
      }

      case 'thresholds': {
        if (metric) {
          data = await checkBillingThresholds(subId, metric, currentPeriod);
        } else {
          // Check thresholds for all metrics
          const records = await db.usageRecord.findMany({
            where: { subscriptionId: subId, period: currentPeriod },
          });
          const uniqueMetrics = [...new Set(records.map(r => r.metric))];

          const alerts: BillingThresholdAlert[] = [];
          for (const m of uniqueMetrics) {
            const thresholdAlerts = await checkBillingThresholds(subId, m, currentPeriod);
            alerts.push(...thresholdAlerts);
          }
          data = alerts;
        }
        break;
      }
    }

    observability.metrics.counter('billing.api.usage.queried', 'Usage data queries', { view });
    observability.measureApiResponse('GET', '/api/billing/usage', 200, Date.now() - startTime);

    return NextResponse.json({
      success: true,
      data,
      meta: {
        subscriptionId: subId,
        period: currentPeriod,
        view,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to get usage data';

    observability.metrics.counter('billing.api.usage.error', 'Usage data query errors', {});
    observability.measureApiResponse('GET', '/api/billing/usage', 500, Date.now() - startTime);

    return NextResponse.json(
      { success: false, error: message },
      { status: 500 },
    );
  }
}

/**
 * POST /api/billing/usage
 * Record usage for a subscription metric.
 *
 * Body: { subscriptionId, metric, value, period?, timestamp?, metadata? }
 */
export async function POST(request: NextRequest) {
  const startTime = Date.now();

  try {
    const body = await request.json();
    const { subscriptionId, metric, value, period, timestamp, metadata } = body;

    // Validate required fields
    if (!subscriptionId) {
      return NextResponse.json(
        { success: false, error: 'subscriptionId is required' },
        { status: 400 },
      );
    }
    if (!metric) {
      return NextResponse.json(
        { success: false, error: 'metric is required' },
        { status: 400 },
      );
    }
    if (typeof value !== 'number' || value < 0) {
      return NextResponse.json(
        { success: false, error: 'value must be a non-negative number' },
        { status: 400 },
      );
    }

    // Validate subscription exists
    const subscription = await db.tenantSubscription.findUnique({
      where: { id: subscriptionId },
    });
    if (!subscription) {
      return NextResponse.json(
        { success: false, error: 'Subscription not found' },
        { status: 404 },
      );
    }

    await recordUsage({
      subscriptionId,
      metric,
      value,
      period,
      timestamp: timestamp ? new Date(timestamp) : undefined,
      metadata,
    });

    // Check thresholds after recording
    const currentPeriod = period || `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`;
    const alerts = await checkBillingThresholds(subscriptionId, metric, currentPeriod);

    observability.metrics.counter('billing.api.usage.recorded', 'Usage records via API', { metric });
    observability.measureApiResponse('POST', '/api/billing/usage', 201, Date.now() - startTime);

    return NextResponse.json(
      {
        success: true,
        message: `Recorded ${value} for ${metric}`,
        data: {
          subscriptionId,
          metric,
          value,
          period: currentPeriod,
          alerts: alerts.length > 0 ? alerts : undefined,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to record usage';

    observability.metrics.counter('billing.api.usage.record_error', 'Usage record errors', {});
    observability.measureApiResponse('POST', '/api/billing/usage', 500, Date.now() - startTime);

    return NextResponse.json(
      { success: false, error: message },
      { status: 500 },
    );
  }
}

/**
 * Handle CORS preflight requests.
 */
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Tenant-Id',
      'Access-Control-Max-Age': '86400',
    },
  });
}
