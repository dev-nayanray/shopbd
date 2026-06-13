import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, amount, orderNumber, paymentRefId } = body;

    const nagadBaseUrl = process.env.NAGAD_BASE_URL || 'https://api.nagad.com/api';

    switch (action) {
      case 'initialize': {
        if (!amount || !orderNumber) {
          return NextResponse.json(
            { success: false, error: 'amount and orderNumber are required' },
            { status: 400 }
          );
        }

        // In production, call Nagad initialize API
        const initResponse = {
          merchantId: process.env.NAGAD_MERCHANT_ID || 'SHOPBD',
          orderId: orderNumber,
          paymentRefId: `NAGAD_REF_${Date.now()}`,
          amount: String(amount),
          currency: 'BDT',
          challenge: `challenge_${Date.now()}`,
        };

        return NextResponse.json({
          success: true,
          data: {
            ...initResponse,
            redirectUrl: `${nagadBaseUrl}/pay/${initResponse.paymentRefId}`,
          },
        });
      }

      case 'complete': {
        if (!paymentRefId) {
          return NextResponse.json(
            { success: false, error: 'paymentRefId is required' },
            { status: 400 }
          );
        }

        // In production, call Nagad complete API
        const completeResponse = {
          paymentRefId,
          trxId: `NAGAD_TRX_${Date.now()}`,
          status: 'SUCCESS',
          amount: String(amount || '0'),
          currency: 'BDT',
          paymentTime: new Date().toISOString(),
        };

        return NextResponse.json({
          success: true,
          data: completeResponse,
          message: 'Payment completed (simulated)',
        });
      }

      default:
        return NextResponse.json(
          { success: false, error: 'Invalid action. Use initialize or complete' },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('Error processing Nagad payment:', error);
    return NextResponse.json({ success: false, error: 'Failed to process Nagad payment' }, { status: 500 });
  }
}
