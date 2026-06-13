import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { amount, tranId, currency, successUrl, failUrl, cancelUrl, cusName, cusEmail, cusPhone, cusAddr1, cusCity, cusCountry } = body;

    if (!amount || !tranId) {
      return NextResponse.json(
        { success: false, error: 'amount and tranId are required' },
        { status: 400 }
      );
    }

    const sslStoreId = process.env.SSLCOMMERZ_STORE_ID || '';
    const sslStorePassword = process.env.SSLCOMMERZ_STORE_PASSWORD || '';
    const sslBaseUrl = process.env.SSLCOMMERZ_BASE_URL || 'https://sandbox.sslcommerz.com';

    // In production, call SSLCommerz initialization API
    const sslData = {
      store_id: sslStoreId,
      store_passwd: sslStorePassword,
      total_amount: String(amount),
      currency: currency || 'BDT',
      tran_id: tranId,
      success_url: successUrl || `${process.env.NEXT_PUBLIC_BASE_URL || ''}/payment/success?tranId=${tranId}`,
      fail_url: failUrl || `${process.env.NEXT_PUBLIC_BASE_URL || ''}/payment/fail?tranId=${tranId}`,
      cancel_url: cancelUrl || `${process.env.NEXT_PUBLIC_BASE_URL || ''}/payment/cancel?tranId=${tranId}`,
      cus_name: cusName || 'Customer',
      cus_email: cusEmail || 'customer@shopbd.com',
      cus_phone: cusPhone || '01700000000',
      cus_add1: cusAddr1 || 'Dhaka',
      cus_city: cusCity || 'Dhaka',
      cus_country: cusCountry || 'Bangladesh',
      shipping_method: 'NO',
      product_name: 'ShopBD Order',
      product_category: 'E-commerce',
      product_profile: 'general',
    };

    // Simulated SSLCommerz response
    const sslResponse = {
      status: 'SUCCESS',
      sessionkey: `SSL_SESSION_${Date.now()}`,
      GatewayPageURL: `${sslBaseUrl}/gwprocess/v4/gw?sessionkey=SSL_SESSION_${Date.now()}`,
      tran_id: tranId,
      amount: String(amount),
      currency: currency || 'BDT',
    };

    return NextResponse.json({
      success: true,
      data: {
        sessionKey: sslResponse.sessionkey,
        gatewayURL: sslResponse.GatewayPageURL,
        tranId,
        amount,
        currency: currency || 'BDT',
      },
    });
  } catch (error) {
    console.error('Error initiating SSLCommerz payment:', error);
    return NextResponse.json({ success: false, error: 'Failed to initiate SSLCommerz payment' }, { status: 500 });
  }
}
