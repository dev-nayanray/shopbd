import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category');
    const status = searchParams.get('status');
    const featured = searchParams.get('featured');
    const limit = parseInt(searchParams.get('limit') || '50');

    const where: Record<string, unknown> = {};
    if (category) where.category = category;
    if (status) where.status = status;
    else where.status = 'active';
    if (featured === 'true') where.featured = true;

    const extensions = await db.marketplaceExtension.findMany({
      where,
      orderBy: { installCount: 'desc' },
      take: limit,
    });

    return NextResponse.json({ extensions });
  } catch (error) {
    console.error('Platform Marketplace Extensions GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch extensions' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      name, slug, description, shortDescription, category, publisherId,
      version, price, pricingModel, icon, screenshots, documentation,
      config, permissions,
    } = body;

    if (!name || !slug || !description || !category) {
      return NextResponse.json({ error: 'name, slug, description, and category are required' }, { status: 400 });
    }

    // Check slug uniqueness
    const existing = await db.marketplaceExtension.findUnique({ where: { slug } });
    if (existing) {
      return NextResponse.json({ error: 'Slug already exists' }, { status: 409 });
    }

    const extension = await db.marketplaceExtension.create({
      data: {
        name,
        slug,
        description,
        shortDescription,
        category,
        publisherId,
        version: version || '1.0.0',
        price: price || 0,
        pricingModel: pricingModel || 'free',
        icon,
        screenshots: screenshots ? (typeof screenshots === 'string' ? screenshots : JSON.stringify(screenshots)) : null,
        documentation,
        config: config ? (typeof config === 'string' ? config : JSON.stringify(config)) : null,
        permissions: permissions ? (typeof permissions === 'string' ? permissions : JSON.stringify(permissions)) : null,
        status: 'pending',
      },
    });

    return NextResponse.json({ extension }, { status: 201 });
  } catch (error) {
    console.error('Platform Marketplace Extensions POST error:', error);
    return NextResponse.json({ error: 'Failed to submit extension' }, { status: 500 });
  }
}
