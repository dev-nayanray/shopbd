import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const platform = searchParams.get('platform');
    const status = searchParams.get('status');

    const where: Record<string, unknown> = {};
    if (platform) where.platform = platform;
    if (status) where.status = status;

    const skip = (page - 1) * limit;

    const [integrations, total] = await Promise.all([
      db.channelIntegration.findMany({
        where,
        include: {
          _count: { select: { syncLogs: true } },
          syncLogs: {
            take: 1,
            orderBy: { createdAt: 'desc' },
            select: { id: true, syncType: true, status: true, createdAt: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      db.channelIntegration.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: integrations,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Error fetching channel integrations:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch integrations' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { platform, name, credentials, settings, tenantId } = body;

    if (!platform || !name) {
      return NextResponse.json(
        { success: false, error: 'platform and name are required' },
        { status: 400 }
      );
    }

    const validPlatforms = ['facebook', 'instagram', 'tiktok', 'whatsapp', 'google_shopping', 'amazon', 'ebay'];
    if (!validPlatforms.includes(platform)) {
      return NextResponse.json(
        { success: false, error: `Invalid platform. Must be one of: ${validPlatforms.join(', ')}` },
        { status: 400 }
      );
    }

    const integration = await db.channelIntegration.create({
      data: {
        platform,
        name,
        tenantId: tenantId || null,
        credentials: credentials ? JSON.stringify(credentials) : null,
        settings: settings ? JSON.stringify(settings) : null,
        status: 'connected',
      },
    });

    return NextResponse.json(
      { success: true, data: integration, message: 'Channel connected successfully' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error connecting channel:', error);
    return NextResponse.json({ success: false, error: 'Failed to connect channel' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, name, credentials, settings, status } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Integration id is required' },
        { status: 400 }
      );
    }

    const integration = await db.channelIntegration.findUnique({ where: { id } });
    if (!integration) {
      return NextResponse.json({ success: false, error: 'Integration not found' }, { status: 404 });
    }

    const updateData: Record<string, unknown> = {};
    if (name) updateData.name = name;
    if (credentials) updateData.credentials = JSON.stringify(credentials);
    if (settings) updateData.settings = JSON.stringify(settings);
    if (status) updateData.status = status;

    const updated = await db.channelIntegration.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({
      success: true,
      data: updated,
      message: 'Integration updated successfully',
    });
  } catch (error) {
    console.error('Error updating integration:', error);
    return NextResponse.json({ success: false, error: 'Failed to update integration' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Integration id is required' },
        { status: 400 }
      );
    }

    const integration = await db.channelIntegration.findUnique({ where: { id } });
    if (!integration) {
      return NextResponse.json({ success: false, error: 'Integration not found' }, { status: 404 });
    }

    await db.channelIntegration.delete({ where: { id } });

    return NextResponse.json({
      success: true,
      message: 'Integration disconnected and removed',
    });
  } catch (error) {
    console.error('Error deleting integration:', error);
    return NextResponse.json({ success: false, error: 'Failed to delete integration' }, { status: 500 });
  }
}
