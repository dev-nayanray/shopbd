import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const devices = await db.deviceTrust.findMany({
      orderBy: { lastSeenAt: 'desc' },
    });

    return NextResponse.json(devices);
  } catch (error) {
    console.error('[SECURITY_DEVICES_GET]', error);
    return NextResponse.json({ error: 'Failed to fetch devices' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, isTrusted } = body;

    if (!id) {
      return NextResponse.json({ error: 'Device ID is required' }, { status: 400 });
    }

    const device = await db.deviceTrust.update({
      where: { id },
      data: { isTrusted: isTrusted ?? true },
    });

    return NextResponse.json(device);
  } catch (error) {
    console.error('[SECURITY_DEVICES_PUT]', error);
    return NextResponse.json({ error: 'Failed to update device trust' }, { status: 500 });
  }
}
