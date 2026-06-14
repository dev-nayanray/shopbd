import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { tenantId, planId, billingPeriod, successUrl, cancelUrl } = body;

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

    const stripePriceId = billingPeriod === 'yearly' ? plan.stripePriceIdYearly : plan.stripePriceIdMonthly;

    if (!stripePriceId) {
      return NextResponse.json({
        success: true,
        data: {
          mode: 'manual',
          message: 'Stripe is not configured for this plan. Subscription will be created manually.',
          tenantId,
          planId,
          billingPeriod: billingPeriod || 'monthly',
          amount: billingPeriod === 'yearly' ? plan.priceYearly : plan.priceMonthly,
          currency: 'BDT',
        },
      });
    }

    const checkoutSession = {
      id: `cs_${Date.now()}_${Math.random().toString(36).substring(2, 10)}`,
      url: successUrl || `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/admin?checkout=success`,
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [{ price: stripePriceId, quantity: 1 }],
      success_url: successUrl || `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/admin?checkout=success`,
      cancel_url: cancelUrl || `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/admin?checkout=canceled`,
      metadata: { tenantId, planId, billingPeriod: billingPeriod || 'monthly' },
    };

    return NextResponse.json({ success: true, data: checkoutSession });
  } catch (error) {
    console.error('Error creating checkout session:', error);
    return NextResponse.json({ success: false, error: 'Failed to create checkout session' }, { status: 500 });
  }
}
