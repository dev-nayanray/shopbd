import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

function parseJsonField(value: string | null | undefined, fallback: any = null) {
  if (!value) return fallback;
  try { return JSON.parse(value); } catch { return fallback; }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get('q');
    const limit = parseInt(searchParams.get('limit') || '10');

    if (!q) {
      return NextResponse.json({ error: 'Search query (q) is required' }, { status: 400 });
    }

    // Search products
    const products = await db.product.findMany({
      where: {
        isActive: true,
        OR: [
          { name: { contains: q } },
          { description: { contains: q } },
          { shortDesc: { contains: q } },
          { tags: { contains: q } },
          { sku: { contains: q } },
        ],
      },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        brand: { select: { id: true, name: true, slug: true } },
        reviews: { select: { rating: true } },
        flashDeals: {
          where: { isActive: true, startDate: { lte: new Date() }, endDate: { gte: new Date() } },
          select: { discountPercent: true },
        },
      },
      take: limit,
      orderBy: { createdAt: 'desc' },
    });

    const enrichedProducts = products.map((product) => {
      const avgRating = product.reviews.length > 0
        ? product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length
        : 0;
      const flashDeal = product.flashDeals[0];
      const discountPrice = flashDeal
        ? Math.round(product.price * (1 - flashDeal.discountPercent / 100))
        : null;

      const { reviews, flashDeals, ...rest } = product;
      return {
        ...rest,
        images: parseJsonField(rest.images, []),
        tags: parseJsonField(rest.tags, []),
        avgRating: Math.round(avgRating * 10) / 10,
        reviewCount: product.reviews.length,
        discountPrice,
      };
    });

    // Search categories
    const categories = await db.category.findMany({
      where: {
        isActive: true,
        OR: [
          { name: { contains: q } },
          { description: { contains: q } },
        ],
      },
      take: 5,
    });

    // Search brands
    const brands = await db.brand.findMany({
      where: {
        isActive: true,
        OR: [
          { name: { contains: q } },
          { description: { contains: q } },
        ],
      },
      take: 5,
    });

    return NextResponse.json({
      query: q,
      products: enrichedProducts,
      categories,
      brands,
      totalResults: enrichedProducts.length + categories.length + brands.length,
    });
  } catch (error) {
    console.error('Error searching:', error);
    return NextResponse.json({ error: 'Failed to search' }, { status: 500 });
  }
}
