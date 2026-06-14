import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

function parseJsonField(value: string | null | undefined, fallback: any = null) {
  if (!value) return fallback;
  try { return JSON.parse(value); } catch { return fallback; }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');
    const action = searchParams.get('action');
    const resolved = searchParams.get('resolved');
    const userId = searchParams.get('userId');
    const orderId = searchParams.get('orderId');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: Record<string, unknown> = {};
    if (type) where.type = type;
    if (action) where.action = action;
    if (resolved === 'true') where.resolved = true;
    else if (resolved === 'false') where.resolved = false;
    if (userId) where.userId = userId;
    if (orderId) where.orderId = orderId;

    const skip = (page - 1) * limit;
    const [events, total] = await Promise.all([
      db.fraudEvent.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      db.fraudEvent.count({ where }),
    ]);

    const enriched = events.map(e => ({
      ...e,
      details: parseJsonField(e.details, {}),
    }));

    return NextResponse.json({
      success: true,
      data: enriched,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Error listing fraud events:', error);
    return NextResponse.json({ success: false, error: 'Failed to list fraud events' }, { status: 500 });
  }
}
