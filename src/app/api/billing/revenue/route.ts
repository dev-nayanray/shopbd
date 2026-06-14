import { NextRequest, NextResponse } from 'next/server';
import { getSubscriptionMetrics, getMRRMovement, recognizeRevenue, getDeferredRevenue } from '@/lib/billing';
import { observability } from '@/lib/observability';

/**
 * GET /api/billing/revenue
 * Get revenue analytics including MRR, ARR, churn, LTV, ARPU, and more.
 *
 * Query params:
 *   - view: 'metrics' | 'mrr_movement' | 'recognition' | 'deferred' (default: 'metrics')
 *   - tenantId: optional tenant filter
 *   - period: optional period (YYYY-MM)
 *   - months: optional number of months for MRR movement (default: 12)
 */
export async function GET(request: NextRequest) {
  const startTime = Date.now();

  try {
    const { searchParams } = new URL(request.url);
    const view = searchParams.get('view') || 'metrics';
    const tenantId = searchParams.get('tenantId') || undefined;
    const period = searchParams.get('period') || undefined;
    const months = parseInt(searchParams.get('months') || '12', 10);

    const validViews = ['metrics', 'mrr_movement', 'recognition', 'deferred'];
    if (!validViews.includes(view)) {
      return NextResponse.json(
        { success: false, error: `view must be one of: ${validViews.join(', ')}` },
        { status: 400 },
      );
    }

    let data: unknown;

    switch (view) {
      case 'metrics': {
        data = await getSubscriptionMetrics({ period, tenantId });
        break;
      }

      case 'mrr_movement': {
        if (isNaN(months) || months < 1 || months > 36) {
          return NextResponse.json(
            { success: false, error: 'months must be between 1 and 36' },
            { status: 400 },
          );
        }
        data = await getMRRMovement({ months, tenantId });
        break;
      }

      case 'recognition': {
        data = await recognizeRevenue(tenantId);
        break;
      }

      case 'deferred': {
        data = await getDeferredRevenue(tenantId);
        break;
      }
    }

    observability.metrics.counter('billing.api.revenue.queried', 'Revenue analytics queries', { view });
    observability.measureApiResponse('GET', '/api/billing/revenue', 200, Date.now() - startTime);

    return NextResponse.json({
      success: true,
      data,
      meta: {
        view,
        tenantId: tenantId || 'all',
        period: period || new Date().toISOString().slice(0, 7),
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to get revenue analytics';

    observability.metrics.counter('billing.api.revenue.error', 'Revenue analytics errors', {});
    observability.measureApiResponse('GET', '/api/billing/revenue', 500, Date.now() - startTime);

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
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Tenant-Id',
      'Access-Control-Max-Age': '86400',
    },
  });
}
