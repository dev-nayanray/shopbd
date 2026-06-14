import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { type, id } = body; // type: 'certificate' or 'chain', id: respective id

    if (!type || !id) {
      return NextResponse.json({ error: 'type and id are required' }, { status: 400 });
    }

    if (type === 'certificate') {
      const cert = await db.digitalCertificate.findUnique({ where: { id } });
      if (!cert) {
        return NextResponse.json({ error: 'Certificate not found' }, { status: 404 });
      }

      const isValid = cert.status === 'active' && (!cert.expiresAt || new Date(cert.expiresAt) > new Date());
      const computedHash = crypto.createHash('sha256').update(cert.certificateData).digest('hex');

      return NextResponse.json({
        valid: isValid,
        hashMatch: computedHash === cert.certificateHash,
        status: cert.status,
        issuedAt: cert.issuedAt,
        expiresAt: cert.expiresAt,
      });
    }

    if (type === 'chain') {
      // Verify supply chain integrity
      const steps = await db.supplyChainVerification.findMany({
        where: { productId: id },
        orderBy: { timestamp: 'asc' },
      });

      if (steps.length === 0) {
        return NextResponse.json({ valid: false, error: 'No chain steps found' }, { status: 404 });
      }

      let chainValid = true;
      const details: { step: string; hashValid: boolean; chainLinkValid: boolean }[] = [];

      for (let i = 0; i < steps.length; i++) {
        const step = steps[i];
        const expectedPrevHash = i === 0 ? null : steps[i - 1].hash;
        const chainLinkValid = step.prevHash === expectedPrevHash;

        // Re-verify hash
        const recomputedHash = crypto
          .createHash('sha256')
          .update(`${step.productId}-${step.step}-${new Date(step.timestamp).getTime()}`)
          .digest('hex');
        const hashValid = recomputedHash === step.hash;

        if (!chainLinkValid || !hashValid) chainValid = false;

        details.push({
          step: step.step,
          hashValid,
          chainLinkValid,
        });
      }

      return NextResponse.json({
        valid: chainValid,
        totalSteps: steps.length,
        details,
      });
    }

    return NextResponse.json({ error: 'Invalid type. Use "certificate" or "chain"' }, { status: 400 });
  } catch (error) {
    console.error('Blockchain Verify POST error:', error);
    return NextResponse.json({ error: 'Failed to verify' }, { status: 500 });
  }
}
