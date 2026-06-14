import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

function parseJsonField(value: string | null | undefined, fallback: any = null) {
  if (!value) return fallback;
  try { return JSON.parse(value); } catch { return fallback; }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const tenantId = searchParams.get('tenantId');
    const funnelId = searchParams.get('funnelId');

    // If a specific funnel is requested
    if (funnelId) {
      const funnel = await db.conversionFunnel.findUnique({ where: { id: funnelId } });
      if (!funnel) {
        return NextResponse.json({ success: false, error: 'Funnel not found' }, { status: 404 });
      }
      return NextResponse.json({
        success: true,
        data: {
          ...funnel,
          steps: parseJsonField(funnel.steps, []),
          data: parseJsonField(funnel.data, []),
          dateRange: parseJsonField(funnel.dateRange, {}),
        },
      });
    }

    // List all funnels for a tenant
    if (tenantId) {
      const funnels = await db.conversionFunnel.findMany({
        where: { tenantId },
        orderBy: { createdAt: 'desc' },
      });

      const enriched = funnels.map(f => ({
        ...f,
        steps: parseJsonField(f.steps, []),
        data: parseJsonField(f.data, []),
        dateRange: parseJsonField(f.dateRange, {}),
      }));

      return NextResponse.json({ success: true, data: enriched });
    }

    // Default: compute standard e-commerce funnel from real data
    const [visitors, productViews, cartAdditions, checkouts, purchases] = await Promise.all([
      db.pageView.count(),
      db.pageView.count({ where: { path: { contains: '/products' } } }),
      db.cartItem.groupBy({ by: ['userId'], _count: true }),
      db.order.count(),
      db.order.count({ where: { status: { in: ['completed', 'delivered'] } } }),
    ]);

    const cartAddCount = cartAdditions.length;

    const standardFunnel = {
      name: 'Standard E-Commerce Funnel',
      steps: [
        { name: 'Visit', event: 'page_view', count: visitors },
        { name: 'Product View', event: 'product_view', count: productViews },
        { name: 'Add to Cart', event: 'add_to_cart', count: cartAddCount },
        { name: 'Checkout', event: 'checkout_start', count: checkouts },
        { name: 'Purchase', event: 'purchase_complete', count: purchases },
      ],
      dropoff: [] as { from: string; to: string; rate: number }[],
    };

    for (let i = 0; i < standardFunnel.steps.length - 1; i++) {
      const from = standardFunnel.steps[i];
      const to = standardFunnel.steps[i + 1];
      const rate = from.count > 0 ? ((from.count - to.count) / from.count) * 100 : 0;
      standardFunnel.dropoff.push({ from: from.name, to: to.name, rate: Math.round(rate * 100) / 100 });
    }

    return NextResponse.json({ success: true, data: [standardFunnel] });
  } catch (error) {
    console.error('Error fetching funnels:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch funnels' }, { status: 500 });
  }
}
