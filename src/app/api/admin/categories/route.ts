import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const categories = await db.category.findMany({
      include: {
        _count: { select: { products: true } },
        parent: { select: { id: true, name: true } },
        children: {
          include: {
            _count: { select: { products: true } },
          },
        },
      },
      orderBy: { sortOrder: 'asc' },
    });

    const enrichedCategories = categories.map(({ _count, ...cat }) => ({
      ...cat,
      productCount: _count.products,
    }));

    return NextResponse.json({ categories: enrichedCategories });
  } catch (error) {
    console.error('Error fetching admin categories:', error);
    return NextResponse.json({ error: 'Failed to fetch categories' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, slug, parentId, description, image, isActive } = body;

    if (!name) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 });
    }

    const categorySlug = slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

    // Check if slug exists
    const existing = await db.category.findFirst({ where: { slug: categorySlug } });
    if (existing) {
      return NextResponse.json({ error: 'Category with this slug already exists' }, { status: 409 });
    }

    const category = await db.category.create({
      data: {
        name,
        slug: categorySlug,
        parentId: parentId || null,
        description: description || null,
        image: image || null,
        isActive: isActive !== false,
      },
    });

    return NextResponse.json({ category, message: 'Category created successfully' }, { status: 201 });
  } catch (error) {
    console.error('Error creating category:', error);
    return NextResponse.json({ error: 'Failed to create category' }, { status: 500 });
  }
}
