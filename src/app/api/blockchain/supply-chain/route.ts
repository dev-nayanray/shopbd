import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const productId = searchParams.get('productId');
    const tenantId = searchParams.get('tenantId');

    const where: Record<string, unknown> = {};
    if (productId) where.productId = productId;
    if (tenantId) where.tenantId = tenantId;

    const chain = await db.supplyChainVerification.findMany({
      where,
      orderBy: { timestamp: 'asc' },
    });

    return NextResponse.json({ chain });
  } catch (error) {
    console.error('Supply Chain GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch supply chain' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { tenantId, productId, step, location, verifiedBy, data } = body;

    if (!productId || !step) {
      return NextResponse.json({ error: 'productId and step are required' }, { status: 400 });
    }

    // Get the last step for chaining
    const lastStep = await db.supplyChainVerification.findFirst({
      where: { productId },
      orderBy: { timestamp: 'desc' },
    });

    const dataStr = data ? (typeof data === 'string' ? data : JSON.stringify(data)) : null;
    const contentHash = crypto
      .createHash('sha256')
      .update(`${productId}-${step}-${Date.now()}`)
      .digest('hex');

    const verification = await db.supplyChainVerification.create({
      data: {
        tenantId,
        productId,
        step,
        location,
        verifiedBy,
        data: dataStr,
        hash: contentHash,
        prevHash: lastStep?.hash || null,
      },
    });

    return NextResponse.json({ verification }, { status: 201 });
  } catch (error) {
    console.error('Supply Chain POST error:', error);
    return NextResponse.json({ error: 'Failed to add supply chain step' }, { status: 500 });
  }
}
