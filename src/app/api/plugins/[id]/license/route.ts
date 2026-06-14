import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { observability } from '@/lib/observability';
import { pluginEngine } from '@/lib/plugins/engine';

function parseJsonField<T>(value: string | null | undefined, fallback: T): T {
  if (!value) return fallback;
  try { return JSON.parse(value) as T; } catch { return fallback; }
}

// ============ POST: Validate a License Key ============

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const startTime = Date.now();

  try {
    const { id } = await params;
    const body = await request.json();
    const { licenseKey, tenantId, action } = body;

    if (!licenseKey) {
      observability.measureApiResponse('POST', '/api/plugins/[id]/license', 400, Date.now() - startTime);
      return NextResponse.json(
        { success: false, error: 'licenseKey is required' },
        { status: 400 }
      );
    }

    if (!tenantId) {
      observability.measureApiResponse('POST', '/api/plugins/[id]/license', 400, Date.now() - startTime);
      return NextResponse.json(
        { success: false, error: 'tenantId is required' },
        { status: 400 }
      );
    }

    // Verify plugin exists
    const plugin = await db.plugin.findUnique({ where: { id } });
    if (!plugin) {
      observability.measureApiResponse('POST', '/api/plugins/[id]/license', 404, Date.now() - startTime);
      return NextResponse.json(
        { success: false, error: 'Plugin not found' },
        { status: 404 }
      );
    }

    // Ensure plugin is registered in engine
    const engineEntry = pluginEngine.getRegisteredPlugin(id);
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

    if (action === 'activate') {
      // Activate the license
      const result = await pluginEngine.activateLicense(id, tenantId, licenseKey);

      if (!result.success) {
        observability.measureApiResponse('POST', '/api/plugins/[id]/license', 400, Date.now() - startTime);
        return NextResponse.json(
          { success: false, error: result.error },
          { status: 400 }
        );
      }

      observability.measureApiResponse('POST', '/api/plugins/[id]/license', 200, Date.now() - startTime);
      return NextResponse.json({
        success: true,
        data: {
          valid: true,
          licenseInfo: result.licenseInfo,
        },
      });
    }

    // Default: validate only
    const validationResult = await pluginEngine.validateLicenseKey(id, tenantId, licenseKey);

    if (!validationResult.valid) {
      observability.measureApiResponse('POST', '/api/plugins/[id]/license', 402, Date.now() - startTime);
      return NextResponse.json({
        success: false,
        data: {
          valid: false,
          error: validationResult.error,
        },
      }, { status: 402 });
    }

    observability.measureApiResponse('POST', '/api/plugins/[id]/license', 200, Date.now() - startTime);
    return NextResponse.json({
      success: true,
      data: {
        valid: true,
        licenseInfo: validationResult.info,
        plugin: {
          id: plugin.id,
          name: plugin.name,
          version: plugin.version,
          monetization: pluginEngine.getMonetizationInfo(id),
        },
      },
    });
  } catch (error) {
    observability.measureApiResponse('POST', '/api/plugins/[id]/license', 500, Date.now() - startTime);
    console.error('Error validating license:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to validate license' },
      { status: 500 }
    );
  }
}

// ============ GET: Check License Status ============

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const startTime = Date.now();

  try {
    const { id } = await params;
    const tenantId = request.headers.get('x-tenant-id') || new URL(request.url).searchParams.get('tenantId');

    if (!tenantId) {
      observability.measureApiResponse('GET', '/api/plugins/[id]/license', 400, Date.now() - startTime);
      return NextResponse.json(
        { success: false, error: 'Tenant ID is required' },
        { status: 400 }
      );
    }

    const plugin = await db.plugin.findUnique({ where: { id } });
    if (!plugin) {
      observability.measureApiResponse('GET', '/api/plugins/[id]/license', 404, Date.now() - startTime);
      return NextResponse.json(
        { success: false, error: 'Plugin not found' },
        { status: 404 }
      );
    }

    // Check engine state
    const engineEntry = pluginEngine.getRegisteredPlugin(id);
    const trialStatus = pluginEngine.isTrialActive(id);
    const monetizationInfo = pluginEngine.getMonetizationInfo(id);

    // Check DB for license info
    const tenantPlugin = await db.tenantPlugin.findUnique({
      where: { tenantId_pluginId: { tenantId, pluginId: id } },
    });

    const licenseData = tenantPlugin ? parseJsonField(tenantPlugin.config, {}) as Record<string, unknown> : null;
    const hasLicense = !!licenseData?.licenseKey;

    observability.measureApiResponse('GET', '/api/plugins/[id]/license', 200, Date.now() - startTime);

    return NextResponse.json({
      success: true,
      data: {
        pluginId: id,
        pluginName: plugin.name,
        tier: monetizationInfo?.tier || (plugin.price === 0 ? 'free' : 'paid'),
        price: plugin.price,
        licensed: hasLicense,
        licenseInfo: engineEntry?.licenseInfo || null,
        trial: trialStatus,
        installed: !!tenantPlugin,
        status: tenantPlugin?.status || 'not_installed',
      },
    });
  } catch (error) {
    observability.measureApiResponse('GET', '/api/plugins/[id]/license', 500, Date.now() - startTime);
    console.error('Error checking license status:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to check license status' },
      { status: 500 }
    );
  }
}
