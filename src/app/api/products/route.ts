import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

function parseJsonField(value: string | null | undefined, fallback: any = null) {
  if (!value) return fallback;
  try { return JSON.parse(value); } catch { return fallback; }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const brand = searchParams.get('brand');
    const search = searchParams.get('search');
    const minPrice = searchParams.get('minPrice');
    const maxPrice = searchParams.get('maxPrice');
    const sort = searchParams.get('sort') || 'newest';
    const featured = searchParams.get('featured');
    const bestSeller = searchParams.get('bestSeller');
    const newArrival = searchParams.get('newArrival');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '12');

    const where: Record<string, unknown> = { isActive: true };

    // Category filter
    if (category) {
      const cat = await db.category.findFirst({ where: { slug: category } });
      if (cat) {
        where.categoryId = cat.id;
      }
    }

    // Brand filter
    if (brand) {
      const b = await db.brand.findFirst({ where: { slug: brand } });
      if (b) {
        where.brandId = b.id;
      }
    }

    // Search filter
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { description: { contains: search } },
        { shortDesc: { contains: search } },
        { tags: { contains: search } },
      ];
    }

    // Price filter
    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) (where.price as Record<string, unknown>).gte = parseFloat(minPrice);
      if (maxPrice) (where.price as Record<string, unknown>).lte = parseFloat(maxPrice);
    }

    // Flags
    if (featured === 'true') where.isFeatured = true;
    if (bestSeller === 'true') where.isBestSeller = true;
    if (newArrival === 'true') where.isNewArrival = true;

    // Sort
    let orderBy: Record<string, string> = { createdAt: 'desc' };
    switch (sort) {
      case 'price_asc':
        orderBy = { price: 'asc' };
        break;
      case 'price_desc':
        orderBy = { price: 'desc' };
        break;
      case 'popular':
        orderBy = { stock: 'desc' };
        break;
      case 'newest':
      default:
        orderBy = { createdAt: 'desc' };
        break;
    }

    const skip = (page - 1) * limit;

    const [products, total] = await Promise.all([
      db.product.findMany({
        where,
        include: {
          category: { select: { id: true, name: true, slug: true } },
          brand: { select: { id: true, name: true, slug: true } },
          flashDeals: {
            where: { isActive: true, startDate: { lte: new Date() }, endDate: { gte: new Date() } },
            select: { id: true, discountPercent: true, endDate: true },
          },
          reviews: { select: { rating: true } },
        },
        orderBy,
        skip,
        take: limit,
      }),
      db.product.count({ where }),
    ]);

    // Calculate average rating and add discount price from flash deals
    const enrichedProducts = products.map((product) => {
      const avgRating = product.reviews.length > 0
        ? product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length
        : 0;
      const reviewCount = product.reviews.length;
      const flashDeal = product.flashDeals[0];
      const discountPrice = flashDeal
        ? Math.round(product.price * (1 - flashDeal.discountPercent / 100))
        : null;

      const { reviews, flashDeals, ...rest } = product;
      return {
        ...rest,
        images: parseJsonField(rest.images, []),
        tags: parseJsonField(rest.tags, []),
        dimensions: parseJsonField(rest.dimensions, null),
        avgRating: Math.round(avgRating * 10) / 10,
        reviewCount,
        discountPrice,
        flashDeal: flashDeal || null,
      };
    });

    return NextResponse.json({
      products: enrichedProducts,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 });
  }
}
