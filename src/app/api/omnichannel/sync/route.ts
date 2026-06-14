import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { integrationId, syncType } = body;

    if (!integrationId || !syncType) {
      return NextResponse.json(
        { success: false, error: 'integrationId and syncType are required' },
        { status: 400 }
      );
    }

    const validSyncTypes = ['product', 'inventory', 'order', 'pricing'];
    if (!validSyncTypes.includes(syncType)) {
      return NextResponse.json(
        { success: false, error: `Invalid syncType. Must be one of: ${validSyncTypes.join(', ')}` },
        { status: 400 }
      );
    }

    const integration = await db.channelIntegration.findUnique({
      where: { id: integrationId },
    });

    if (!integration) {
      return NextResponse.json({ success: false, error: 'Integration not found' }, { status: 404 });
    }

    // Simulate sync - create a sync log
    const recordsTotal = Math.floor(Math.random() * 100) + 10;
    const recordsSynced = Math.floor(recordsTotal * (0.7 + Math.random() * 0.3));
    const hasErrors = recordsSynced < recordsTotal;

    const syncLog = await db.channelSyncLog.create({
      data: {
        integrationId,
        syncType,
        status: hasErrors ? 'partial' : 'success',
        recordsTotal,
        recordsSynced,
        errors: hasErrors ? JSON.stringify([{ message: 'Some records failed to sync', count: recordsTotal - recordsSynced }]) : null,
        completedAt: new Date(),
      },
    });

    // Update integration's lastSyncAt
    await db.channelIntegration.update({
      where: { id: integrationId },
      data: {
        lastSyncAt: new Date(),
        syncErrors: hasErrors ? integration.syncErrors + 1 : 0,
      },
    });

    return NextResponse.json({
      success: true,
      data: syncLog,
      message: `Sync completed: ${recordsSynced}/${recordsTotal} records synced`,
    });
  } catch (error) {
    console.error('Error triggering sync:', error);
    return NextResponse.json({ success: false, error: 'Failed to trigger sync' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const integrationId = searchParams.get('integrationId');

    if (!integrationId) {
      return NextResponse.json(
        { success: false, error: 'integrationId is required' },
        { status: 400 }
      );
    }

    const integration = await db.channelIntegration.findUnique({
      where: { id: integrationId },
      include: {
        syncLogs: {
          take: 10,
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!integration) {
      return NextResponse.json({ success: false, error: 'Integration not found' }, { status: 404 });
    }

    const lastSync = integration.syncLogs[0] || null;
    const totalSyncs = await db.channelSyncLog.count({ where: { integrationId } });
    const successCount = await db.channelSyncLog.count({
      where: { integrationId, status: 'success' },
    });
    const failedCount = await db.channelSyncLog.count({
      where: { integrationId, status: 'failed' },
    });

    return NextResponse.json({
      success: true,
      data: {
        integrationId,
        platform: integration.platform,
        status: integration.status,
        lastSyncAt: integration.lastSyncAt,
        syncErrors: integration.syncErrors,
        totalSyncs,
        successCount,
        failedCount,
        successRate: totalSyncs > 0 ? Math.round((successCount / totalSyncs) * 100) : 0,
        lastSync,
        recentLogs: integration.syncLogs,
      },
    });
  } catch (error) {
    console.error('Error fetching sync status:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch sync status' }, { status: 500 });
  }
}
