import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { paymentId, gatewayRef, gatewayResponse, method } = body;

    if (!paymentId) {
      return NextResponse.json(
        { success: false, error: 'paymentId is required' },
        { status: 400 }
      );
    }

    const payment = await db.paymentTransaction.findUnique({
      where: { id: paymentId },
      include: { order: true },
    });

    if (!payment) {
      return NextResponse.json({ success: false, error: 'Payment not found' }, { status: 404 });
    }

    if (payment.status === 'completed') {
      return NextResponse.json({ success: true, data: payment, message: 'Payment already verified' });
    }

    // Verify payment based on method
    let isVerified = false;
    const verifiedGatewayRef: string | undefined = gatewayRef ?? undefined;

    switch (method || payment.method) {
      case 'bkash': {
        // In production, call bKash query API with payment ID
        // For now, trust the gateway response
        isVerified = !!gatewayRef;
        break;
      }
      case 'nagad': {
        isVerified = !!gatewayRef;
        break;
      }
      case 'stripe': {
        // In production, verify with Stripe API
        isVerified = !!gatewayRef;
        break;
      }
      case 'paypal': {
        // In production, verify with PayPal API
        isVerified = !!gatewayRef;
        break;
      }
      case 'sslcommerz': {
        // In production, validate with SSLCommerz
        isVerified = !!gatewayRef;
        break;
      }
      case 'cod': {
        isVerified = true;
        break;
      }
      default:
        isVerified = !!gatewayRef;
    }

    if (isVerified) {
      // Update payment status
      const updatedPayment = await db.paymentTransaction.update({
        where: { id: paymentId },
        data: {
          status: 'completed',
          gatewayRef: verifiedGatewayRef || payment.gatewayRef,
          gatewayData: gatewayResponse ? JSON.stringify(gatewayResponse) : payment.gatewayData,
        },
      });

      // Update order payment status
      if (payment.orderId) {
        await db.order.update({
          where: { id: payment.orderId },
          data: {
            paymentStatus: 'paid',
            paidAt: new Date(),
            transactionId: verifiedGatewayRef ?? paymentId ?? undefined,
          },
        });
      }

      // Create status history
      if (payment.orderId) {
        await db.orderStatusHistory.create({
          data: {
            orderId: payment.orderId,
            status: 'confirmed',
            comment: `Payment verified via ${payment.method}`,
            updatedBy: 'system',
          },
        });
      }

      // Update order status to processing
      if (payment.orderId) {
        await db.order.update({
          where: { id: payment.orderId },
          data: { status: 'processing' },
        });
      }

      return NextResponse.json({
        success: true,
        data: updatedPayment,
        message: 'Payment verified successfully',
      });
    } else {
      // Mark as failed
      await db.paymentTransaction.update({
        where: { id: paymentId },
        data: {
          status: 'failed',
          gatewayData: gatewayResponse ? JSON.stringify(gatewayResponse) : payment.gatewayData,
        },
      });

      return NextResponse.json({
        success: false,
        error: 'Payment verification failed',
      }, { status: 400 });
    }
  } catch (error) {
    console.error('Error verifying payment:', error);
    return NextResponse.json({ success: false, error: 'Failed to verify payment' }, { status: 500 });
  }
}
