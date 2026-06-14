import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');
    const tenantId = searchParams.get('tenantId');
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');

    const where: Record<string, unknown> = {};
    if (userId) where.userId = userId;
    if (tenantId) where.tenantId = tenantId;

    const [profiles, total] = await Promise.all([
      db.customerDataPlatform.findMany({
        where,
        orderBy: { lastActive: 'desc' },
        take: limit,
        skip: offset,
      }),
      db.customerDataPlatform.count({ where }),
    ]);

    return NextResponse.json({ profiles, total, limit, offset });
  } catch (error) {
    console.error('CDP GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch customer profiles' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { tenantId, userId, anonymousId, traits, events, segments, ltv } = body;

    if (!userId && !anonymousId) {
      return NextResponse.json({ error: 'userId or anonymousId is required' }, { status: 400 });
    }

    // Upsert profile
    const existing = userId
      ? await db.customerDataPlatform.findFirst({ where: { userId, tenantId: tenantId || null } })
      : await db.customerDataPlatform.findFirst({ where: { anonymousId, tenantId: tenantId || null } });

    let profile;
    if (existing) {
      profile = await db.customerDataPlatform.update({
        where: { id: existing.id },
        data: {
          traits: traits ? (typeof traits === 'string' ? traits : JSON.stringify(traits)) : undefined,
          events: events ? (typeof events === 'string' ? events : JSON.stringify(events)) : undefined,
          segments: segments ? (typeof segments === 'string' ? segments : JSON.stringify(segments)) : undefined,
          ltv: ltv !== undefined ? ltv : undefined,
          totalEvents: { increment: 1 },
          lastActive: new Date(),
        },
      });
    } else {
      profile = await db.customerDataPlatform.create({
        data: {
          tenantId,
          userId,
          anonymousId,
          traits: traits ? (typeof traits === 'string' ? traits : JSON.stringify(traits)) : '{}',
          events: events ? (typeof events === 'string' ? events : JSON.stringify(events)) : '{}',
          segments: segments ? (typeof segments === 'string' ? segments : JSON.stringify(segments)) : '[]',
          ltv: ltv || 0,
          totalEvents: 1,
          lastActive: new Date(),
        },
      });
    }

    return NextResponse.json({ profile });
  } catch (error) {
    console.error('CDP POST error:', error);
    return NextResponse.json({ error: 'Failed to update customer profile' }, { status: 500 });
  }
}
