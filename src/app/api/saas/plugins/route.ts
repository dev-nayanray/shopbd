import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

function parseJsonField(value: string | null | undefined, fallback: any = null) {
  if (!value) return fallback;
  try { return JSON.parse(value); } catch { return fallback; }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const active = searchParams.get('active');
    const search = searchParams.get('search');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: Record<string, unknown> = {};
    if (category) where.category = category;
    if (active === 'true') where.isActive = true;
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { description: { contains: search } },
      ];
    }

    const skip = (page - 1) * limit;
    const [plugins, total] = await Promise.all([
      db.plugin.findMany({
        where,
        orderBy: { downloads: 'desc' },
        skip,
        take: limit,
      }),
      db.plugin.count({ where }),
    ]);

    const enriched = plugins.map(p => ({
      ...p,
      config: parseJsonField(p.config, {}),
      permissions: parseJsonField(p.permissions, []),
    }));

    return NextResponse.json({
      success: true,
      data: enriched,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Error listing plugins:', error);
    return NextResponse.json({ success: false, error: 'Failed to list plugins' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, slug, description, version, author, category, price, icon, config, permissions } = body;

    if (!name || !slug) {
      return NextResponse.json({ success: false, error: 'name and slug are required' }, { status: 400 });
    }

    const existing = await db.plugin.findFirst({ where: { OR: [{ name }, { slug }] } });
    if (existing) {
      return NextResponse.json({ success: false, error: 'Plugin with this name or slug already exists' }, { status: 409 });
    }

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
        permissions: JSON.stringify(permissions || []),
      },
    });

    return NextResponse.json({ success: true, data: plugin }, { status: 201 });
  } catch (error) {
    console.error('Error creating plugin:', error);
    return NextResponse.json({ success: false, error: 'Failed to create plugin' }, { status: 500 });
  }
}
