import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

function parseJsonField(value: string | null | undefined, fallback: unknown = null) {
  if (!value) return fallback;
  try { return JSON.parse(value); } catch { return fallback; }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const search = searchParams.get('search') || '';
    const type = searchParams.get('type') || '';
    const severity = searchParams.get('severity') || '';
    const resolved = searchParams.get('resolved') || '';
    const startDate = searchParams.get('startDate') || '';
    const endDate = searchParams.get('endDate') || '';
    const sort = searchParams.get('sort') || 'createdAt';
    const order = searchParams.get('order') || 'desc';

    const where: Record<string, unknown> = {};

    if (type) where.type = type;
    if (severity) where.severity = severity;
    if (resolved !== '') where.resolved = resolved === 'true';

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) (where.createdAt as Record<string, unknown>).gte = new Date(startDate);
      if (endDate) (where.createdAt as Record<string, unknown>).lte = new Date(endDate);
    }

    if (search) {
      where.OR = [
        { type: { contains: search } },
        { ip: { contains: search } },
      ];
    }

    const skip = (page - 1) * limit;
    const orderBy: Record<string, string> = { [sort]: order };

    const [events, total] = await Promise.all([
      db.securityEvent.findMany({
        where,
        orderBy,
        skip,
        take: limit,
      }),
      db.securityEvent.count({ where }),
    ]);

    const enriched = events.map((e) => ({
      ...e,
      details: parseJsonField(e.details),
    }));

    // Summary stats
    const criticalCount = await db.securityEvent.count({
      where: { severity: 'critical', resolved: false },
    });
    const highCount = await db.securityEvent.count({
      where: { severity: 'high', resolved: false },
    });
    const unresolvedCount = await db.securityEvent.count({
      where: { resolved: false },
    });

    return NextResponse.json({
      success: true,
      data: enriched,
      summary: {
        unresolvedCritical: criticalCount,
        unresolvedHigh: highCount,
        totalUnresolved: unresolvedCount,
      },
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Error fetching security events:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch security events' }, { status: 500 });
  }
}
