import { NextRequest, NextResponse } from 'next/server';
import { createCheckoutSession } from '@/lib/billing';
import { observability } from '@/lib/observability';

/**
 * POST /api/billing/checkout
 * Create a Stripe checkout session for subscription payment.
 *
 * Body: { tenantId, planId, billingPeriod, successUrl?, cancelUrl?, customerEmail?, metadata? }
 */
export async function POST(request: NextRequest) {
  const startTime = Date.now();

  try {
    const body = await request.json();
    const { tenantId, planId, billingPeriod, successUrl, cancelUrl, customerEmail, metadata } = body;

    // Validate required fields
    if (!tenantId) {
      return NextResponse.json(
        { success: false, error: 'tenantId is required' },
        { status: 400 },
      );
    }
    if (!planId) {
      return NextResponse.json(
        { success: false, error: 'planId is required' },
        { status: 400 },
      );
    }

    const validPeriods = ['monthly', 'yearly'];
    const period = billingPeriod || 'monthly';
    if (!validPeriods.includes(period)) {
      return NextResponse.json(
        { success: false, error: 'billingPeriod must be "monthly" or "yearly"' },
        { status: 400 },
      );
    }

    const session = await createCheckoutSession({
      tenantId,
      planId,
      billingPeriod: period as 'monthly' | 'yearly',
      successUrl,
      cancelUrl,
      customerEmail,
      metadata,
    });

    observability.metrics.counter('billing.api.checkout.success', 'Successful checkout session creations', {});
    observability.measureApiResponse('POST', '/api/billing/checkout', 200, Date.now() - startTime);

    return NextResponse.json(
      {
        success: true,
        data: {
          id: session.id,
          url: session.url,
          mode: session.mode,
          customerId: session.customerId,
          expiresAt: session.expiresAt.toISOString(),
        },
      },
      { status: 200 },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create checkout session';

    observability.metrics.counter('billing.api.checkout.error', 'Checkout session creation errors', {});
    observability.measureApiResponse('POST', '/api/billing/checkout', 500, Date.now() - startTime);

    if (message.includes('not found')) {
      return NextResponse.json(
        { success: false, error: message },
        { status: 404 },
      );
    }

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
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Tenant-Id',
      'Access-Control-Max-Age': '86400',
    },
  });
}
