import { NextRequest, NextResponse } from 'next/server';
import { cache } from '@/lib/cache';
import { db } from '@/lib/db';
import { observability } from '@/lib/observability';
import { pluginEngine, type PluginManifest, type PluginPermission, type PluginMonetization, type PluginDependency } from '@/lib/plugins/engine';
import { pluginStore } from '@/lib/plugins/store';

function parseJsonField(value: string | null | undefined, fallback: unknown = null): unknown {
  if (!value) return fallback;
  try { return JSON.parse(value); } catch { return fallback; }
}

// ============ GET: Browse/Search Plugins ============

export async function GET(request: NextRequest) {
  const startTime = Date.now();

  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search');
    const category = searchParams.get('category');
    const tier = searchParams.get('tier') as 'free' | 'paid' | 'freemium' | null;
    const sort = searchParams.get('sort') as 'popular' | 'newest' | 'rating' | 'downloads' | 'price_asc' | 'price_desc' | null;
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const tagsStr = searchParams.get('tags');
    const tags = tagsStr ? tagsStr.split(',') : undefined;

    // If simple search, use store's search
    if (search && !category && !tier && !tags) {
      const results = await pluginStore.searchPlugins(search, limit);
      observability.measureApiResponse('GET', '/api/plugins/registry', 200, Date.now() - startTime);
      return NextResponse.json({ success: true, data: results });
    }

    // Otherwise use full browse
    const result = await pluginStore.browsePlugins({
      page,
      limit,
      category: category || undefined,
      search: search || undefined,
      sort: sort || undefined,
      tier: tier || undefined,
      tags,
    });

    observability.measureApiResponse('GET', '/api/plugins/registry', 200, Date.now() - startTime);
    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    observability.measureApiResponse('GET', '/api/plugins/registry', 500, Date.now() - startTime);
    console.error('Error browsing plugins:', error);
    return NextResponse.json({ success: false, error: 'Failed to browse plugins' }, { status: 500 });
  }
}

// ============ POST: Publish a New Plugin ============

export async function POST(request: NextRequest) {
  const startTime = Date.now();

  try {
    const body = await request.json();
    const {
      name,
      slug,
      description,
      version,
      author,
      category,
      price,
      icon,
      config,
      permissions,
      dependencies,
      monetization,
      screenshots,
      tags,
      changelog,
      publisherId,
    } = body;

    if (!name || !slug) {
      observability.measureApiResponse('POST', '/api/plugins/registry', 400, Date.now() - startTime);
      return NextResponse.json(
        { success: false, error: 'name and slug are required' },
        { status: 400 }
      );
    }

    // Check for existing plugin
    const existing = await db.plugin.findFirst({
      where: { OR: [{ name }, { slug }] },
    });
    if (existing) {
      observability.measureApiResponse('POST', '/api/plugins/registry', 409, Date.now() - startTime);
      return NextResponse.json(
        { success: false, error: 'Plugin with this name or slug already exists' },
        { status: 409 }
      );
    }

    // Build permissions array
    const pluginPermissions: PluginPermission[] = (permissions || []).map(
      (p: { name: string; description?: string; granted?: boolean }) => ({
        name: p.name,
        description: p.description || '',
        granted: p.granted !== false,
      })
    );

    // Build monetization info
    const pluginMonetization: PluginMonetization = monetization || {
      tier: (price ?? 0) === 0 ? 'free' : 'paid',
      price: price ?? 0,
      currency: 'USD',
      licenseKeyRequired: (price ?? 0) > 0,
    };

    // Build dependencies
    const pluginDependencies: PluginDependency[] = (dependencies || []).map(
      (d: { pluginId: string; versionRange?: string; required?: boolean }) => ({
        pluginId: d.pluginId,
        versionRange: d.versionRange || '*',
        required: d.required !== false,
      })
    );

    // Register with the engine
    const manifest: PluginManifest = {
      id: '', // Will be set after DB creation
      name,
      slug,
      version: version || '1.0.0',
      description,
      author,
      category,
      icon,
      permissions: pluginPermissions,
      dependencies: pluginDependencies,
      monetization: pluginMonetization,
      configSchema: config || {},
    };

    // Create in DB
    const plugin = await db.plugin.create({
      data: {
        name,
        slug,
        description: description || null,
        version: version || '1.0.0',
        author: author || null,
        category: category || null,
        price: price ?? 0,
        icon: icon || null,
        config: JSON.stringify(config || {}),
        permissions: JSON.stringify(pluginPermissions),
        isActive: true,
      } as never,
    });

    // Update manifest with actual ID
    manifest.id = plugin.id;

    // Register with the engine
    const regResult = pluginEngine.registerPlugin(manifest);
    if (!regResult.success) {
      // Rollback DB creation
      await db.plugin.delete({ where: { id: plugin.id } });
      observability.measureApiResponse('POST', '/api/plugins/registry', 400, Date.now() - startTime);
      return NextResponse.json(
        { success: false, error: regResult.error },
        { status: 400 }
      );
    }

    // Set store metadata
    if (screenshots || tags || changelog || publisherId) {
      pluginStore.setPluginMetadata(plugin.id, {
        screenshots: screenshots || [],
        tags: tags || [],
        changelog: changelog || [],
        publisherId: publisherId || '',
      });
    }

    observability.measureApiResponse('POST', '/api/plugins/registry', 201, Date.now() - startTime);

    return NextResponse.json({
      success: true,
      data: {
        ...plugin,
        config: parseJsonField(plugin.config, {}),
        permissions: parseJsonField(plugin.permissions, []),
      },
    }, { status: 201 });
  } catch (error) {
    observability.measureApiResponse('POST', '/api/plugins/registry', 500, Date.now() - startTime);
    console.error('Error publishing plugin:', error);
    return NextResponse.json({ success: false, error: 'Failed to publish plugin' }, { status: 500 });
  }
}
