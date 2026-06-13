import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const category = searchParams.get('category');
    const status = searchParams.get('status');

    const where: Record<string, unknown> = {};

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { sku: { contains: search } },
        { description: { contains: search } },
      ];
    }

    if (category) {
      const cat = await db.category.findFirst({ where: { slug: category } });
      if (cat) where.categoryId = cat.id;
    }

    if (status === 'active') where.isActive = true;
    if (status === 'inactive') where.isActive = false;
    if (status === 'lowstock') {
      where.stock = { lte: 10 };
      where.manageStock = true;
    }

    const skip = (page - 1) * limit;

    const [products, total] = await Promise.all([
      db.product.findMany({
        where,
        include: {
          category: { select: { id: true, name: true, slug: true } },
          brand: { select: { id: true, name: true, slug: true } },
          _count: { select: { reviews: true, orderItems: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      db.product.count({ where }),
    ]);

    return NextResponse.json({
      products,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Error fetching admin products:', error);
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      name,
      slug,
      description,
      shortDesc,
      sku,
      barcode,
      price,
      comparePrice,
      costPrice,
      images,
      mainImage,
      stock,
      weight,
      dimensions,
      type,
      tags,
      isActive,
      isFeatured,
      isNewArrival,
      isBestSeller,
      categoryId,
      brandId,
      vendorId,
      variations,
      attributes,
    } = body;

    if (!name || !slug || !description || !sku || price === undefined) {
      return NextResponse.json({ error: 'name, slug, description, sku, and price are required' }, { status: 400 });
    }

    // Check if slug or sku already exists
    const existing = await db.product.findFirst({
      where: { OR: [{ slug }, { sku }] },
    });

    if (existing) {
      return NextResponse.json({ error: 'Product with this slug or SKU already exists' }, { status: 409 });
    }

    const product = await db.product.create({
      data: {
        name,
        slug,
        description,
        shortDesc,
        sku,
        barcode,
        price: parseFloat(price),
        comparePrice: comparePrice ? parseFloat(comparePrice) : null,
        costPrice: costPrice ? parseFloat(costPrice) : null,
        images: images ? JSON.stringify(images) : '[]',
        mainImage,
        stock: stock || 0,
        weight: weight ? parseFloat(weight) : null,
        dimensions: dimensions ? JSON.stringify(dimensions) : null,
        type: type || 'physical',
        tags: tags ? JSON.stringify(tags) : '[]',
        isActive: isActive !== false,
        isFeatured: isFeatured || false,
        isNewArrival: isNewArrival || false,
        isBestSeller: isBestSeller || false,
        categoryId: categoryId || null,
        brandId: brandId || null,
        vendorId: vendorId || null,
        variations: variations
          ? { create: variations.map((v: Record<string, unknown>) => ({
              sku: v.sku as string,
              price: parseFloat(v.price as string),
              comparePrice: v.comparePrice ? parseFloat(v.comparePrice as string) : null,
              stock: (v.stock as number) || 0,
              attributes: v.attributes as string,
              image: (v.image as string) || null,
              isActive: v.isActive !== false,
            })) }
          : undefined,
        attributes: attributes
          ? { create: attributes.map((a: { name: string; value: string }) => ({
              name: a.name,
              value: a.value,
            })) }
          : undefined,
      },
      include: {
        category: true,
        brand: true,
        variations: true,
        attributes: true,
      },
    });

    return NextResponse.json({ product, message: 'Product created successfully' }, { status: 201 });
  } catch (error) {
    console.error('Error creating product:', error);
    return NextResponse.json({ error: 'Failed to create product' }, { status: 500 });
  }
}
