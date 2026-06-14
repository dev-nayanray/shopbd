import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const certificate = await db.digitalCertificate.findUnique({ where: { id } });

    if (!certificate) {
      return NextResponse.json({ error: 'Certificate not found' }, { status: 404 });
    }

    return NextResponse.json({ certificate });
  } catch (error) {
    console.error('Blockchain Certificate GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch certificate' }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();

    const existing = await db.digitalCertificate.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'Certificate not found' }, { status: 404 });
    }

    // Revoke certificate
    const certificate = await db.digitalCertificate.update({
      where: { id },
      data: {
        status: body.status || 'revoked',
        certificateData: body.certificateData
          ? (typeof body.certificateData === 'string' ? body.certificateData : JSON.stringify(body.certificateData))
          : undefined,
      },
    });

    return NextResponse.json({ certificate });
  } catch (error) {
    console.error('Blockchain Certificate PUT error:', error);
    return NextResponse.json({ error: 'Failed to update certificate' }, { status: 500 });
  }
}
