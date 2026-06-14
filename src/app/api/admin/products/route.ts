import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const category = searchParams.get('category');
    const brand = searchParams.get('brand');
    const status = searchParams.get('status');
    const sortField = searchParams.get('sortField') || 'createdAt';
    const sortDir = searchParams.get('sortDir') || 'desc';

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

    if (brand) {
      const b = await db.brand.findFirst({ where: { slug: brand } });
      if (b) where.brandId = b.id;
    }

    if (status === 'active') where.isActive = true;
    if (status === 'inactive') where.isActive = false;
    if (status === 'lowstock') {
      where.stock = { lte: 10 };
      where.manageStock = true;
    }

    const skip = (page - 1) * limit;

    // Build orderBy
    const validSortFields = ['name', 'price', 'stock', 'createdAt', 'sku'];
    const orderByField = validSortFields.includes(sortField) ? sortField : 'createdAt';
    const orderBy = { [orderByField]: sortDir === 'asc' ? 'asc' as const : 'desc' as const };

    const [products, total] = await Promise.all([
      db.product.findMany({
        where,
        include: {
          category: { select: { id: true, name: true, slug: true } },
          brand: { select: { id: true, name: true, slug: true } },
          _count: { select: { reviews: true, orderItems: true } },
        },
        orderBy,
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
      name, slug, description, shortDesc, sku, barcode,
      price, comparePrice, costPrice, images, mainImage,
      stock, manageStock, lowStockThreshold, weight, dimensions, type,
      tags, isActive, isFeatured, isNewArrival, isBestSeller,
      categoryId, brandId, vendorId, variations, attributes,
      metaTitle, metaDescription, canonicalUrl,
    } = body;

    if (!name || !slug || !description || !sku || price === undefined) {
      return NextResponse.json({ error: 'name, slug, description, sku, and price are required' }, { status: 400 });
    }

    const existing = await db.product.findFirst({
      where: { OR: [{ slug }, { sku }] },
    });

    if (existing) {
      return NextResponse.json({ error: 'Product with this slug or SKU already exists' }, { status: 409 });
    }

    const product = await db.product.create({
      data: {
        name, slug, description, shortDesc, sku, barcode,
        price: parseFloat(price),
        comparePrice: comparePrice ? parseFloat(comparePrice) : null,
        costPrice: costPrice ? parseFloat(costPrice) : null,
        images: images ? JSON.stringify(images) : '[]',
        mainImage,
        stock: stock || 0,
        manageStock: manageStock !== false,
        lowStockThreshold: lowStockThreshold || 10,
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
        metaTitle: metaTitle || null,
        metaDescription: metaDescription || null,
        canonicalUrl: canonicalUrl || null,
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

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { ids, action } = body;

    if (!ids || !Array.isArray(ids) || ids.length === 0 || !action) {
      return NextResponse.json({ error: 'ids array and action are required' }, { status: 400 });
    }

    let result;
    switch (action) {
      case 'activate':
        result = await db.product.updateMany({ where: { id: { in: ids } }, data: { isActive: true } });
        break;
      case 'deactivate':
        result = await db.product.updateMany({ where: { id: { in: ids } }, data: { isActive: false } });
        break;
      case 'delete':
        // Delete related records first
        await db.cartItem.deleteMany({ where: { product: { id: { in: ids } } } });
        await db.wishlistItem.deleteMany({ where: { product: { id: { in: ids } } } });
        await db.review.deleteMany({ where: { product: { id: { in: ids } } } });
        await db.inventoryLog.deleteMany({ where: { product: { id: { in: ids } } } });
        await db.stockAdjustment.deleteMany({ where: { product: { id: { in: ids } } } });
        await db.productVariation.deleteMany({ where: { productId: { in: ids } } });
        await db.productAttribute.deleteMany({ where: { productId: { in: ids } } });
        await db.flashDeal.deleteMany({ where: { productId: { in: ids } } });
        result = await db.product.deleteMany({ where: { id: { in: ids } } });
        break;
      default:
        return NextResponse.json({ error: 'Invalid action. Use: activate, deactivate, delete' }, { status: 400 });
    }

    return NextResponse.json({ success: true, affected: result.count });
  } catch (error) {
    console.error('Error performing bulk action:', error);
    return NextResponse.json({ error: 'Failed to perform bulk action' }, { status: 500 });
  }
}
