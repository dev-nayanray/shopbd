import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status');
    const tenantId = searchParams.get('tenantId');
    const productId = searchParams.get('productId');
    const limit = parseInt(searchParams.get('limit') || '50');

    const where: Record<string, unknown> = {};
    if (status) where.status = status;
    if (tenantId) where.tenantId = tenantId;
    if (productId) where.productId = productId;

    const certificates = await db.digitalCertificate.findMany({
      where,
      orderBy: { issuedAt: 'desc' },
      take: limit,
    });

    return NextResponse.json({ certificates });
  } catch (error) {
    console.error('Blockchain Certificates GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch certificates' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { tenantId, productId, certificateData, issuer, expiresAt, verificationUrl } = body;

    if (!certificateData || !issuer) {
      return NextResponse.json({ error: 'certificateData and issuer are required' }, { status: 400 });
    }

    const certDataStr = typeof certificateData === 'string' ? certificateData : JSON.stringify(certificateData);
    const certificateHash = crypto.createHash('sha256').update(certDataStr + Date.now()).digest('hex');

    const certificate = await db.digitalCertificate.create({
      data: {
        tenantId,
        productId,
        certificateHash,
        certificateData: certDataStr,
        issuer,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
        verificationUrl,
        status: 'active',
      },
    });

    return NextResponse.json({ certificate }, { status: 201 });
  } catch (error) {
    console.error('Blockchain Certificates POST error:', error);
    return NextResponse.json({ error: 'Failed to issue certificate' }, { status: 500 });
  }
}
