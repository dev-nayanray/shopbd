import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { orderId, method, userId, paymentDetails } = body;

    if (!orderId || !method) {
      return NextResponse.json(
        { success: false, error: 'orderId and method are required' },
        { status: 400 }
      );
    }

    const validMethods = ['cod', 'bkash', 'nagad', 'rocket', 'stripe', 'paypal', 'sslcommerz'];
    if (!validMethods.includes(method)) {
      return NextResponse.json(
        { success: false, error: `Invalid method. Must be: ${validMethods.join(', ')}` },
        { status: 400 }
      );
    }

    const order = await db.order.findUnique({ where: { id: orderId } });
    if (!order) {
      return NextResponse.json({ success: false, error: 'Order not found' }, { status: 404 });
    }

    // Check if payment already exists
    const existingPayment = await db.paymentTransaction.findUnique({
      where: { orderId },
    });
    if (existingPayment && existingPayment.status === 'completed') {
      return NextResponse.json(
        { success: false, error: 'Payment already completed for this order' },
        { status: 400 }
      );
    }

    // Create payment transaction
    const payment = await db.paymentTransaction.create({
      data: {
        orderId,
        userId: userId || order.userId,
        amount: order.totalAmount,
        currency: order.currency,
        method,
        status: method === 'cod' ? 'completed' : 'pending',
        paymentDetails: paymentDetails ? JSON.stringify(paymentDetails) : null,
        ...(method === 'cod' && { gatewayRef: `COD-${Date.now()}` }),
      },
    });

    // Update order payment status for COD
    if (method === 'cod') {
      await db.order.update({
        where: { id: orderId },
        data: {
          paymentStatus: 'paid',
          paymentMethod: 'cod',
          paidAt: new Date(),
          transactionId: payment.id,
        },
      });
    }

    // Generate gateway-specific payment data
    let gatewayData: Record<string, unknown> = {};

    switch (method) {
      case 'bkash': {
        const bkashBaseUrl = process.env.BKASH_BASE_URL || 'https://checkout.pay.bka.sh/v1.2';
        gatewayData = {
          initUrl: `${bkashBaseUrl}/payment/create`,
          executeUrl: `${bkashBaseUrl}/payment/execute`,
          queryUrl: `${bkashBaseUrl}/payment/query`,
          amount: order.totalAmount,
          merchantInvoiceNumber: order.orderNumber,
        };
        break;
      }
      case 'nagad': {
        const nagadBaseUrl = process.env.NAGAD_BASE_URL || 'https://api.nagad.com/api';
        gatewayData = {
          initUrl: `${nagadBaseUrl}/dfs/check-out/initialize`,
          amount: order.totalAmount,
          orderNumber: order.orderNumber,
        };
        break;
      }
      case 'stripe': {
        const stripeBaseUrl = 'https://api.stripe.com/v1';
        gatewayData = {
          checkoutUrl: `${stripeBaseUrl}/checkout/sessions`,
          amount: Math.round(order.totalAmount * 100), // Stripe uses cents
          currency: 'bdt',
          successUrl: `${process.env.NEXT_PUBLIC_BASE_URL || ''}/payment/success?orderId=${orderId}`,
          cancelUrl: `${process.env.NEXT_PUBLIC_BASE_URL || ''}/payment/cancel?orderId=${orderId}`,
        };
        break;
      }
      case 'paypal': {
        const paypalBaseUrl = process.env.PAYPAL_BASE_URL || 'https://api-m.sandbox.paypal.com';
        gatewayData = {
          orderUrl: `${paypalBaseUrl}/v2/checkout/orders`,
          amount: order.totalAmount,
          currency: 'USD',
          returnUrl: `${process.env.NEXT_PUBLIC_BASE_URL || ''}/payment/success?orderId=${orderId}`,
          cancelUrl: `${process.env.NEXT_PUBLIC_BASE_URL || ''}/payment/cancel?orderId=${orderId}`,
        };
        break;
      }
      case 'sslcommerz': {
        const sslBaseUrl = process.env.SSLCOMMERZ_BASE_URL || 'https://sandbox.sslcommerz.com';
        gatewayData = {
          initUrl: `${sslBaseUrl}/gwprocess/v4/api.php`,
          amount: order.totalAmount,
          tranId: payment.id,
          successUrl: `${process.env.NEXT_PUBLIC_BASE_URL || ''}/payment/success?orderId=${orderId}`,
          failUrl: `${process.env.NEXT_PUBLIC_BASE_URL || ''}/payment/fail?orderId=${orderId}`,
          cancelUrl: `${process.env.NEXT_PUBLIC_BASE_URL || ''}/payment/cancel?orderId=${orderId}`,
        };
        break;
      }
      case 'cod': {
        gatewayData = {
          message: 'Cash on Delivery - Payment will be collected upon delivery',
        };
        break;
      }
    }

    // Update payment with gateway data
    await db.paymentTransaction.update({
      where: { id: payment.id },
      data: {
        gatewayData: JSON.stringify(gatewayData),
        status: method === 'cod' ? 'completed' : 'processing',
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        paymentId: payment.id,
        method,
        amount: order.totalAmount,
        currency: order.currency,
        status: method === 'cod' ? 'completed' : 'pending',
        gatewayData,
      },
    });
  } catch (error) {
    console.error('Error creating payment:', error);
    return NextResponse.json({ success: false, error: 'Failed to create payment' }, { status: 500 });
  }
}
