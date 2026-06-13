import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { paymentId, amount, reason, adminId } = body;

    if (!paymentId || !amount || !reason) {
      return NextResponse.json(
        { success: false, error: 'paymentId, amount, and reason are required' },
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

    if (payment.status !== 'completed') {
      return NextResponse.json(
        { success: false, error: 'Can only refund completed payments' },
        { status: 400 }
      );
    }

    if (amount > payment.amount - payment.refundAmount) {
      return NextResponse.json(
        { success: false, error: 'Refund amount exceeds available amount' },
        { status: 400 }
      );
    }

    // Process refund via gateway (placeholder - in production, call actual gateway API)
    let refundGatewayRef: string | null = null;
    switch (payment.method) {
      case 'stripe': {
        // In production: call Stripe refund API
        refundGatewayRef = `RE-STRIPE-${Date.now()}`;
        break;
      }
      case 'paypal': {
        // In production: call PayPal refund API
        refundGatewayRef = `RE-PAYPAL-${Date.now()}`;
        break;
      }
      case 'bkash': {
        refundGatewayRef = `RE-BKASH-${Date.now()}`;
        break;
      }
      case 'nagad': {
        refundGatewayRef = `RE-NAGAD-${Date.now()}`;
        break;
      }
      case 'sslcommerz': {
        refundGatewayRef = `RE-SSL-${Date.now()}`;
        break;
      }
      default:
        refundGatewayRef = `RE-${Date.now()}`;
    }

    const newRefundAmount = payment.refundAmount + amount;
    const isFullRefund = newRefundAmount >= payment.amount;
    const newPaymentStatus = isFullRefund ? 'refunded' : 'partially_refunded';

    // Update payment
    const updatedPayment = await db.paymentTransaction.update({
      where: { id: paymentId },
      data: {
        refundAmount: newRefundAmount,
        refundReason: reason,
        refundedAt: new Date(),
        status: newPaymentStatus,
        metadata: JSON.stringify({
          ...(payment.metadata ? JSON.parse(payment.metadata) : {}),
          refunds: [
            ...((payment.metadata ? JSON.parse(payment.metadata) : {}) as Record<string, unknown>).refunds
              ? ((JSON.parse(payment.metadata!) as Record<string, unknown>).refunds as unknown[])
              : [],
            {
              amount,
              reason,
              gatewayRef: refundGatewayRef,
              refundedAt: new Date().toISOString(),
            },
          ],
        }),
      },
    });

    // Update order payment status
    if (payment.orderId) {
      await db.order.update({
        where: { id: payment.orderId },
        data: {
          paymentStatus: isFullRefund ? 'refunded' : 'partially_refunded',
        },
      });

      // Create or update refund record
      const existingRefund = await db.refund.findUnique({
        where: { orderId: payment.orderId },
      });

      if (existingRefund) {
        await db.refund.update({
          where: { id: existingRefund.id },
          data: {
            amount: existingRefund.amount + amount,
            status: 'processed',
            transactionId: refundGatewayRef,
            processedAt: new Date(),
          },
        });
      } else {
        await db.refund.create({
          data: {
            orderId: payment.orderId,
            amount,
            reason,
            status: 'processed',
            transactionId: refundGatewayRef,
            processedAt: new Date(),
          },
        });
      }

      // Order status history
      await db.orderStatusHistory.create({
        data: {
          orderId: payment.orderId,
          status: 'refunded',
          comment: `Refund of ${amount} BDT processed. Reason: ${reason}`,
          updatedBy: adminId || 'system',
        },
      });
    }

    // Audit log
    if (adminId) {
      await db.auditLog.create({
        data: {
          userId: adminId,
          action: 'payment_refund',
          entity: 'PaymentTransaction',
          entityId: paymentId,
          newValues: JSON.stringify({ refundAmount: amount, reason, status: newPaymentStatus }),
        },
      });
    }

    return NextResponse.json({
      success: true,
      data: {
        paymentId,
        refundAmount: amount,
        totalRefunded: newRefundAmount,
        status: newPaymentStatus,
        gatewayRef: refundGatewayRef,
      },
      message: 'Refund processed successfully',
    });
  } catch (error) {
    console.error('Error processing refund:', error);
    return NextResponse.json({ success: false, error: 'Failed to process refund' }, { status: 500 });
  }
}
