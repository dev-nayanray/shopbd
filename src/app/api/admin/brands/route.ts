import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const brands = await db.brand.findMany({
      include: {
        _count: { select: { products: true } },
      },
      orderBy: { name: 'asc' },
    });

    const enrichedBrands = brands.map(({ _count, ...brand }) => ({
      ...brand,
      productCount: _count.products,
    }));

    return NextResponse.json({ brands: enrichedBrands });
  } catch (error) {
    console.error('Error fetching admin brands:', error);
    return NextResponse.json({ error: 'Failed to fetch brands' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, slug, description, logo, website, isActive } = body;

    if (!name) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 });
    }

    const brandSlug = slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

    // Check if slug exists
    const existing = await db.brand.findFirst({ where: { slug: brandSlug } });
    if (existing) {
      return NextResponse.json({ error: 'Brand with this slug already exists' }, { status: 409 });
    }

    const brand = await db.brand.create({
      data: {
        name,
        slug: brandSlug,
        description: description || null,
        logo: logo || null,
        website: website || null,
        isActive: isActive !== false,
      },
    });

    return NextResponse.json({ brand, message: 'Brand created successfully' }, { status: 201 });
  } catch (error) {
    console.error('Error creating brand:', error);
    return NextResponse.json({ error: 'Failed to create brand' }, { status: 500 });
  }
}
