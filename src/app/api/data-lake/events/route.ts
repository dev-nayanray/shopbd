import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const eventType = searchParams.get('eventType');
    const source = searchParams.get('source');
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');

    const where: Record<string, unknown> = {};
    if (eventType) where.eventType = eventType;
    if (source) where.source = source;

    const [events, total] = await Promise.all([
      db.eventStream.findMany({
        where,
        orderBy: { timestamp: 'desc' },
        take: limit,
        skip: offset,
      }),
      db.eventStream.count({ where }),
    ]);

    return NextResponse.json({ events, total, limit, offset });
  } catch (error) {
    console.error('Data Lake Events GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch events' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { tenantId, eventType, entityId, userId, sessionId, payload, source } = body;

    if (!eventType || !payload) {
      return NextResponse.json({ error: 'eventType and payload are required' }, { status: 400 });
    }

    const event = await db.eventStream.create({
      data: {
        tenantId,
        eventType,
        entityId,
        userId,
        sessionId,
        payload: typeof payload === 'string' ? payload : JSON.stringify(payload),
        source,
      },
    });

    return NextResponse.json({ event }, { status: 201 });
  } catch (error) {
    console.error('Data Lake Events POST error:', error);
    return NextResponse.json({ error: 'Failed to ingest event' }, { status: 500 });
  }
}
