import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ gateway: string }> }
) {
  try {
    const { gateway } = await params;
    const validGateways = ['bkash', 'nagad', 'stripe', 'paypal', 'sslcommerz'];

    if (!validGateways.includes(gateway)) {
      return NextResponse.json({ success: false, error: 'Invalid gateway' }, { status: 400 });
    }

    const body = await request.json();
    const headers = Object.fromEntries(request.headers.entries());

    // Log webhook data
    const webhookLog = await db.paymentWebhookLog.create({
      data: {
        gateway,
        eventType: body.event_type || body.status || body.type || 'webhook',
        payload: JSON.stringify(body),
        headers: JSON.stringify(headers),
        processed: false,
      },
    });

    try {
      let orderId: string | null = null;
      let gatewayRef: string | null = null;
      let paymentStatus = 'pending';

      // Parse webhook based on gateway
      switch (gateway) {
        case 'bkash': {
          gatewayRef = body.paymentID || body.trxID;
          paymentStatus = body.transactionStatus === 'Completed' ? 'completed' : 'failed';
          // Find payment by gateway ref
          const payment = await db.paymentTransaction.findFirst({
            where: { gatewayRef },
          });
          orderId = payment?.orderId || null;
          break;
        }
        case 'nagad': {
          gatewayRef = body.paymentRefId || body.orderId;
          paymentStatus = body.status === 'SUCCESS' ? 'completed' : 'failed';
          const payment = await db.paymentTransaction.findFirst({
            where: { gatewayRef },
          });
          orderId = payment?.orderId || null;
          break;
        }
        case 'stripe': {
          gatewayRef = body.data?.object?.payment_intent || body.id;
          paymentStatus = body.type === 'checkout.session.completed' ? 'completed' : 'pending';
          const payment = await db.paymentTransaction.findFirst({
            where: { gatewayRef },
          });
          orderId = payment?.orderId || null;
          break;
        }
        case 'paypal': {
          gatewayRef = body.resource?.id || body.id;
          paymentStatus = body.event_type === 'CHECKOUT.ORDER.APPROVED' ? 'completed' : 'pending';
          const payment = await db.paymentTransaction.findFirst({
            where: { gatewayRef },
          });
          orderId = payment?.orderId || null;
          break;
        }
        case 'sslcommerz': {
          gatewayRef = body.tran_id || body.bank_tran_id;
          paymentStatus = body.status === 'VALID' || body.status === 'VALIDATED' ? 'completed' : 'failed';
          // SSLCommerz sends tran_id which is our payment ID
          const paymentById = await db.paymentTransaction.findUnique({
            where: { id: gatewayRef || '' },
          });
          orderId = paymentById?.orderId || null;
          break;
        }
      }

      // Update payment if found
      if (orderId) {
        const payment = await db.paymentTransaction.findFirst({
          where: { orderId },
        });

        if (payment) {
          await db.paymentTransaction.update({
            where: { id: payment.id },
            data: {
              status: paymentStatus === 'completed' ? 'completed' : 'failed',
              gatewayRef: gatewayRef || payment.gatewayRef,
              gatewayData: JSON.stringify(body),
            },
          });

          if (paymentStatus === 'completed') {
            await db.order.update({
              where: { id: orderId },
              data: {
                paymentStatus: 'paid',
                paidAt: new Date(),
                transactionId: gatewayRef || payment.id,
                status: 'processing',
              },
            });

            await db.orderStatusHistory.create({
              data: {
                orderId,
                status: 'processing',
                comment: `Payment confirmed via ${gateway} webhook`,
                updatedBy: 'system',
              },
            });
          }
        }
      }

      // Mark webhook as processed
      await db.paymentWebhookLog.update({
        where: { id: webhookLog.id },
        data: { processed: true },
      });

      return NextResponse.json({ success: true, message: 'Webhook processed' });
    } catch (processError) {
      // Mark webhook as failed
      await db.paymentWebhookLog.update({
        where: { id: webhookLog.id },
        data: {
          processed: false,
          error: processError instanceof Error ? processError.message : 'Processing failed',
        },
      });
      throw processError;
    }
  } catch (error) {
    console.error('Error processing webhook:', error);
    return NextResponse.json({ success: false, error: 'Webhook processing failed' }, { status: 500 });
  }
}
