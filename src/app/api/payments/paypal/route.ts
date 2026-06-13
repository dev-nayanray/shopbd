import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { amount, orderId, currency, returnUrl, cancelUrl } = body;

    if (!amount || !orderId) {
      return NextResponse.json(
        { success: false, error: 'amount and orderId are required' },
        { status: 400 }
      );
    }

    const paypalBaseUrl = process.env.PAYPAL_BASE_URL || 'https://api-m.sandbox.paypal.com';
    const paypalClientId = process.env.PAYPAL_CLIENT_ID || '';

    // In production, create actual PayPal order
    const orderData = {
      intent: 'CAPTURE',
      purchase_units: [
        {
          reference_id: orderId,
          amount: {
            currency_code: currency || 'USD',
            value: String(amount),
          },
          description: `ShopBD Order #${orderId}`,
        },
      ],
      application_context: {
        brand_name: 'ShopBD',
        return_url: returnUrl || `${process.env.NEXT_PUBLIC_BASE_URL || ''}/payment/success?orderId=${orderId}`,
        cancel_url: cancelUrl || `${process.env.NEXT_PUBLIC_BASE_URL || ''}/payment/cancel?orderId=${orderId}`,
      },
    };

    // Simulated PayPal response
    const paypalOrder = {
      id: `PAYPAL-${Date.now()}`,
      status: 'CREATED',
      links: [
        {
          href: `${paypalBaseUrl}/webapps/hermes?token=PAYPAL-${Date.now()}`,
          rel: 'approve',
          method: 'GET',
        },
      ],
    };

    return NextResponse.json({
      success: true,
      data: {
        orderId: paypalOrder.id,
        status: paypalOrder.status,
        approvalUrl: paypalOrder.links[0].href,
        amount,
        currency: currency || 'USD',
      },
    });
  } catch (error) {
    console.error('Error creating PayPal order:', error);
    return NextResponse.json({ success: false, error: 'Failed to create PayPal order' }, { status: 500 });
  }
}
