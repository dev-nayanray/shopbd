import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { observability } from '@/lib/observability';
import { pluginEngine } from '@/lib/plugins/engine';
import { pluginStore } from '@/lib/plugins/store';

function parseJsonField<T>(value: string | null | undefined, fallback: T): T {
  if (!value) return fallback;
  try { return JSON.parse(value) as T; } catch { return fallback; }
}

// ============ GET: List Installed Plugins ============

export async function GET(request: NextRequest) {
  const startTime = Date.now();

  try {
    const tenantId = request.headers.get('x-tenant-id') || new URL(request.url).searchParams.get('tenantId');
    if (!tenantId) {
      observability.measureApiResponse('GET', '/api/plugins/installed', 400, Date.now() - startTime);
      return NextResponse.json(
        { success: false, error: 'Tenant ID is required' },
        { status: 400 }
      );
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
            price: true,
            rating: true,
            reviewCount: true,
            downloads: true,
          },
        },
      },
      orderBy: { installedAt: 'desc' },
    });

    const enriched = installedPlugins.map((p) => ({
      ...p,
      config: parseJsonField(p.config, {}),
      // Include engine state if available
      engineState: pluginEngine.getPluginState(p.pluginId),
    }));

    observability.measureApiResponse('GET', '/api/plugins/installed', 200, Date.now() - startTime);
    return NextResponse.json({ success: true, data: enriched });
  } catch (error) {
    observability.measureApiResponse('GET', '/api/plugins/installed', 500, Date.now() - startTime);
    console.error('Error listing installed plugins:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to list installed plugins' },
      { status: 500 }
    );
  }
}

// ============ POST: Install a Plugin ============

export async function POST(request: NextRequest) {
  const startTime = Date.now();

  try {
    const tenantId = request.headers.get('x-tenant-id') || new URL(request.url).searchParams.get('tenantId');
    if (!tenantId) {
      observability.measureApiResponse('POST', '/api/plugins/installed', 400, Date.now() - startTime);
      return NextResponse.json(
        { success: false, error: 'Tenant ID is required' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { pluginId, config, licenseKey } = body;

    if (!pluginId) {
      observability.measureApiResponse('POST', '/api/plugins/installed', 400, Date.now() - startTime);
      return NextResponse.json(
        { success: false, error: 'pluginId is required' },
        { status: 400 }
      );
    }

    const plugin = await db.plugin.findUnique({ where: { id: pluginId } });
    if (!plugin) {
      observability.measureApiResponse('POST', '/api/plugins/installed', 404, Date.now() - startTime);
      return NextResponse.json(
        { success: false, error: 'Plugin not found' },
        { status: 404 }
      );
    }

    if (!plugin.isActive) {
      observability.measureApiResponse('POST', '/api/plugins/installed', 400, Date.now() - startTime);
      return NextResponse.json(
        { success: false, error: 'Plugin is not available for installation' },
        { status: 400 }
      );
    }

    // Check if already installed
    const existing = await db.tenantPlugin.findUnique({
      where: { tenantId_pluginId: { tenantId, pluginId } },
    });
    if (existing) {
      observability.measureApiResponse('POST', '/api/plugins/installed', 409, Date.now() - startTime);
      return NextResponse.json(
        { success: false, error: 'Plugin is already installed for this tenant' },
        { status: 409 }
      );
    }

    // Install via store service
    const result = await pluginStore.installPlugin(pluginId, tenantId, { config, licenseKey });

    if (!result.success) {
      const statusCode = result.error?.includes('License') ? 402 : 400;
      observability.measureApiResponse('POST', '/api/plugins/installed', statusCode, Date.now() - startTime);
      return NextResponse.json({ success: false, error: result.error }, { status: statusCode });
    }

    // Also register with the engine if not already
    const engineEntry = pluginEngine.getRegisteredPlugin(pluginId);
    if (!engineEntry) {
      pluginEngine.registerPlugin({
        id: plugin.id,
        name: plugin.name,
        slug: plugin.slug,
        version: plugin.version,
        description: plugin.description || undefined,
        author: plugin.author || undefined,
        category: plugin.category || undefined,
        icon: plugin.icon || undefined,
        permissions: parseJsonField(plugin.permissions, []),
        monetization: {
          tier: plugin.price === 0 ? 'free' : 'paid',
          price: plugin.price > 0 ? plugin.price : undefined,
          currency: 'USD',
          licenseKeyRequired: plugin.price > 0,
        },
      });
    }

    // Try to install via engine
    await pluginEngine.installPlugin(pluginId, tenantId, { config, licenseKey });

    const tenantPlugin = await db.tenantPlugin.findUnique({
      where: { tenantId_pluginId: { tenantId, pluginId } },
    });

    observability.measureApiResponse('POST', '/api/plugins/installed', 201, Date.now() - startTime);
    return NextResponse.json({
      success: true,
      data: tenantPlugin ? { ...tenantPlugin, config: parseJsonField(tenantPlugin.config, {}) } : null,
    }, { status: 201 });
  } catch (error) {
    observability.measureApiResponse('POST', '/api/plugins/installed', 500, Date.now() - startTime);
    console.error('Error installing plugin:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to install plugin' },
      { status: 500 }
    );
  }
}
