import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const integrationId = searchParams.get('integrationId');
    const syncType = searchParams.get('syncType');
    const status = searchParams.get('status');

    const where: Record<string, unknown> = {};
    if (integrationId) where.integrationId = integrationId;
    if (syncType) where.syncType = syncType;
    if (status) where.status = status;

    const skip = (page - 1) * limit;

    const [logs, total] = await Promise.all([
      db.channelSyncLog.findMany({
        where,
        include: {
          integration: {
            select: { id: true, platform: true, name: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      db.channelSyncLog.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: logs,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Error fetching sync logs:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch sync logs' }, { status: 500 });
  }
}
