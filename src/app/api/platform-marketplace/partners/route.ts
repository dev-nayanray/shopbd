import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const tenantId = searchParams.get('tenantId');
    const type = searchParams.get('type');
    const tier = searchParams.get('tier');
    const status = searchParams.get('status');

    const where: Record<string, unknown> = {};
    if (tenantId) where.tenantId = tenantId;
    if (type) where.type = type;
    if (tier) where.tier = tier;
    if (status) where.status = status;

    const partners = await db.partner.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ partners });
  } catch (error) {
    console.error('Platform Marketplace Partners GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch partners' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { tenantId, name, type, tier, contactEmail, contactPhone, commissionRate, status, metadata } = body;

    if (!name || !type || !contactEmail) {
      return NextResponse.json({ error: 'name, type, and contactEmail are required' }, { status: 400 });
    }

    const partner = await db.partner.create({
      data: {
        tenantId,
        name,
        type,
        tier: tier || 'standard',
        contactEmail,
        contactPhone,
        commissionRate: commissionRate || 0,
        status: status || 'active',
        metadata: metadata ? (typeof metadata === 'string' ? metadata : JSON.stringify(metadata)) : null,
      },
    });

    return NextResponse.json({ partner }, { status: 201 });
  } catch (error) {
    console.error('Platform Marketplace Partners POST error:', error);
    return NextResponse.json({ error: 'Failed to create partner' }, { status: 500 });
  }
}
