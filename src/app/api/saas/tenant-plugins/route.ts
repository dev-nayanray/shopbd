import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

function parseJsonField(value: string | null | undefined, fallback: any = null) {
  if (!value) return fallback;
  try { return JSON.parse(value); } catch { return fallback; }
}

export async function GET(request: NextRequest) {
  try {
    const tenantId = request.headers.get('x-tenant-id') || new URL(request.url).searchParams.get('tenantId');
    if (!tenantId) {
      return NextResponse.json({ success: false, error: 'Tenant ID is required' }, { status: 400 });
    }

    const installedPlugins = await db.tenantPlugin.findMany({
      where: { tenantId },
      include: {
        plugin: {
          select: {
            id: true,
            name: true,
            slug: true,
            description: true,
            icon: true,
            version: true,
            category: true,
            author: true,
          },
        },
      },
      orderBy: { installedAt: 'desc' },
    });

    const enriched = installedPlugins.map(p => ({
      ...p,
      config: parseJsonField(p.config, {}),
    }));

    return NextResponse.json({ success: true, data: enriched });
  } catch (error) {
    console.error('Error listing tenant plugins:', error);
    return NextResponse.json({ success: false, error: 'Failed to list tenant plugins' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const tenantId = request.headers.get('x-tenant-id') || new URL(request.url).searchParams.get('tenantId');
    if (!tenantId) {
      return NextResponse.json({ success: false, error: 'Tenant ID is required' }, { status: 400 });
    }

    const body = await request.json();
    const { pluginId, config } = body;

    if (!pluginId) {
      return NextResponse.json({ success: false, error: 'pluginId is required' }, { status: 400 });
    }

    const plugin = await db.plugin.findUnique({ where: { id: pluginId } });
    if (!plugin) {
      return NextResponse.json({ success: false, error: 'Plugin not found' }, { status: 404 });
    }

    const existing = await db.tenantPlugin.findUnique({
      where: { tenantId_pluginId: { tenantId, pluginId } },
    });
    if (existing) {
      return NextResponse.json({ success: false, error: 'Plugin is already installed for this tenant' }, { status: 409 });
    }

    const tenantPlugin = await db.tenantPlugin.create({
      data: {
        tenantId,
        pluginId,
        status: 'active',
        config: JSON.stringify(config || {}),
        installedAt: new Date(),
      },
    });

    await db.plugin.update({
      where: { id: pluginId },
      data: { downloads: { increment: 1 } },
    });

    return NextResponse.json({ success: true, data: { ...tenantPlugin, config: parseJsonField(tenantPlugin.config, {}) } }, { status: 201 });
  } catch (error) {
    console.error('Error installing plugin:', error);
    return NextResponse.json({ success: false, error: 'Failed to install plugin' }, { status: 500 });
  }
}
