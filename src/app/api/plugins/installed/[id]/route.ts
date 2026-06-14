import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { observability } from '@/lib/observability';
import { pluginEngine } from '@/lib/plugins/engine';

function parseJsonField(value: string | null | undefined, fallback: unknown = null): unknown {
  if (!value) return fallback;
  try { return JSON.parse(value); } catch { return fallback; }
}

// ============ GET: Get Specific Installed Plugin ============

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const startTime = Date.now();

  try {
    const { id } = await params;
    const tenantId = request.headers.get('x-tenant-id') || new URL(request.url).searchParams.get('tenantId');

    const tenantPlugin = await db.tenantPlugin.findUnique({
      where: { id },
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
            permissions: true,
            config: true,
          },
        },
      },
    });

    if (!tenantPlugin) {
      observability.measureApiResponse('GET', '/api/plugins/installed/[id]', 404, Date.now() - startTime);
      return NextResponse.json(
        { success: false, error: 'Installed plugin not found' },
        { status: 404 }
      );
    }

    observability.measureApiResponse('GET', '/api/plugins/installed/[id]', 200, Date.now() - startTime);

    return NextResponse.json({
      success: true,
      data: {
        ...tenantPlugin,
        config: parseJsonField(tenantPlugin.config, {}),
        plugin: {
          ...tenantPlugin.plugin,
          permissions: parseJsonField(tenantPlugin.plugin.permissions, []),
          config: parseJsonField(tenantPlugin.plugin.config, {}),
        },
        engineState: pluginEngine.getPluginState(tenantPlugin.pluginId),
        permissions: pluginEngine.getPermissions(tenantPlugin.pluginId),
        trial: pluginEngine.isTrialActive(tenantPlugin.pluginId),
      },
    });
  } catch (error) {
    observability.measureApiResponse('GET', '/api/plugins/installed/[id]', 500, Date.now() - startTime);
    console.error('Error fetching installed plugin:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch installed plugin' },
      { status: 500 }
    );
  }
}

// ============ PATCH: Update Installed Plugin ============

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const startTime = Date.now();

  try {
    const { id } = await params;
    const tenantId = request.headers.get('x-tenant-id') || new URL(request.url).searchParams.get('tenantId');
    const body = await request.json();
    const { config, status, action } = body;

    const existing = await db.tenantPlugin.findUnique({ where: { id } });
    if (!existing) {
      observability.measureApiResponse('PATCH', '/api/plugins/installed/[id]', 404, Date.now() - startTime);
      return NextResponse.json(
        { success: false, error: 'Installed plugin not found' },
        { status: 404 }
      );
    }

    // Handle lifecycle actions
    if (action === 'activate') {
      if (!tenantId) {
        return NextResponse.json(
          { success: false, error: 'Tenant ID is required for activation' },
          { status: 400 }
        );
      }
      const result = await pluginEngine.activatePlugin(existing.pluginId, tenantId);
      if (!result.success) {
        return NextResponse.json({ success: false, error: result.error }, { status: 400 });
      }

      const updated = await db.tenantPlugin.update({
        where: { id },
        data: { status: 'active' },
      });

      observability.measureApiResponse('PATCH', '/api/plugins/installed/[id]', 200, Date.now() - startTime);
      return NextResponse.json({
        success: true,
        data: { ...updated, config: parseJsonField(updated.config, {}) },
      });
    }

    if (action === 'deactivate') {
      if (!tenantId) {
        return NextResponse.json(
          { success: false, error: 'Tenant ID is required for deactivation' },
          { status: 400 }
        );
      }
      const result = await pluginEngine.deactivatePlugin(existing.pluginId, tenantId);
      if (!result.success) {
        return NextResponse.json({ success: false, error: result.error }, { status: 400 });
      }

      const updated = await db.tenantPlugin.update({
        where: { id },
        data: { status: 'disabled' },
      });

      observability.measureApiResponse('PATCH', '/api/plugins/installed/[id]', 200, Date.now() - startTime);
      return NextResponse.json({
        success: true,
        data: { ...updated, config: parseJsonField(updated.config, {}) },
      });
    }

    // Handle config/status update
    const data: Record<string, unknown> = {};
    if (config) data.config = JSON.stringify(config);
    if (status) data.status = status;

    const tenantPlugin = await db.tenantPlugin.update({ where: { id }, data });

    observability.measureApiResponse('PATCH', '/api/plugins/installed/[id]', 200, Date.now() - startTime);
    return NextResponse.json({
      success: true,
      data: { ...tenantPlugin, config: parseJsonField(tenantPlugin.config, {}) },
    });
  } catch (error) {
    observability.measureApiResponse('PATCH', '/api/plugins/installed/[id]', 500, Date.now() - startTime);
    console.error('Error updating installed plugin:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update installed plugin' },
      { status: 500 }
    );
  }
}

// ============ DELETE: Uninstall Plugin ============

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const startTime = Date.now();

  try {
    const { id } = await params;
    const tenantId = request.headers.get('x-tenant-id') || new URL(request.url).searchParams.get('tenantId');

    const existing = await db.tenantPlugin.findUnique({ where: { id } });
    if (!existing) {
      observability.measureApiResponse('DELETE', '/api/plugins/installed/[id]', 404, Date.now() - startTime);
      return NextResponse.json(
        { success: false, error: 'Installed plugin not found' },
        { status: 404 }
      );
    }

    // Uninstall via engine
    if (tenantId) {
      await pluginEngine.uninstallPlugin(existing.pluginId, tenantId);
    }

    // Delete from DB
    await db.tenantPlugin.delete({ where: { id } });

    observability.measureApiResponse('DELETE', '/api/plugins/installed/[id]', 200, Date.now() - startTime);
    return NextResponse.json({
      success: true,
      data: { message: 'Plugin uninstalled successfully' },
    });
  } catch (error) {
    observability.measureApiResponse('DELETE', '/api/plugins/installed/[id]', 500, Date.now() - startTime);
    console.error('Error uninstalling plugin:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to uninstall plugin' },
      { status: 500 }
    );
  }
}
