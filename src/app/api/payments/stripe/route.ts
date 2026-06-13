import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { amount, orderId, currency, successUrl, cancelUrl } = body;

    if (!amount || !orderId) {
      return NextResponse.json(
        { success: false, error: 'amount and orderId are required' },
        { status: 400 }
      );
    }

    const stripeSecretKey = process.env.STRIPE_SECRET_KEY || '';

    // In production, create actual Stripe checkout session
    const sessionData = {
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: currency || 'bdt',
            product_data: { name: `Order #${orderId}` },
            unit_amount: Math.round(amount * 100), // Stripe uses cents
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: successUrl || `${process.env.NEXT_PUBLIC_BASE_URL || ''}/payment/success?orderId=${orderId}`,
      cancel_url: cancelUrl || `${process.env.NEXT_PUBLIC_BASE_URL || ''}/payment/cancel?orderId=${orderId}`,
      metadata: { orderId },
    };

    // Simulated Stripe response
    const session = {
      id: `cs_${Date.now()}`,
      object: 'checkout.session',
      url: `https://checkout.stripe.com/pay/cs_${Date.now()}`,
      amount_total: Math.round(amount * 100),
      currency: currency || 'bdt',
      payment_status: 'unpaid',
      metadata: { orderId },
    };

    return NextResponse.json({
      success: true,
      data: {
        sessionId: session.id,
        url: session.url,
        amount: amount,
        currency: currency || 'bdt',
      },
    });
  } catch (error) {
    console.error('Error creating Stripe session:', error);
    return NextResponse.json({ success: false, error: 'Failed to create Stripe checkout session' }, { status: 500 });
  }
}
