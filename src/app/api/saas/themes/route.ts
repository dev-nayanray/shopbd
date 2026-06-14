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

    const where: Record<string, unknown> = {};
    if (category) where.category = category;
    if (active === 'true') where.isActive = true;

    const themes = await db.theme.findMany({
      where,
      orderBy: { downloads: 'desc' },
    });

    const enriched = themes.map(t => ({
      ...t,
      config: parseJsonField(t.config, {}),
      sections: parseJsonField(t.sections, []),
    }));

    return NextResponse.json({ success: true, data: enriched });
  } catch (error) {
    console.error('Error listing themes:', error);
    return NextResponse.json({ success: false, error: 'Failed to list themes' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, slug, description, preview, version, author, category, price, config, sections } = body;

    if (!name || !slug) {
      return NextResponse.json({ success: false, error: 'name and slug are required' }, { status: 400 });
    }

    const existing = await db.theme.findFirst({ where: { OR: [{ name }, { slug }] } });
    if (existing) {
      return NextResponse.json({ success: false, error: 'Theme with this name or slug already exists' }, { status: 409 });
    }

    const theme = await db.theme.create({
      data: {
        name,
        slug,
        description: description || null,
        preview: preview || null,
        version: version || '1.0.0',
        author: author || null,
        category: category || 'free',
        price: price ?? 0,
        config: JSON.stringify(config || {}),
        sections: JSON.stringify(sections || []),
      },
    });

    return NextResponse.json({ success: true, data: theme }, { status: 201 });
  } catch (error) {
    console.error('Error creating theme:', error);
    return NextResponse.json({ success: false, error: 'Failed to create theme' }, { status: 500 });
  }
}
