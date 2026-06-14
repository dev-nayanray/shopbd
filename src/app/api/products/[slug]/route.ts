import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

function parseJsonField(value: string | null | undefined, fallback: any = null) {
  if (!value) return fallback;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    const product = await db.product.findUnique({
      where: { slug },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        brand: { select: { id: true, name: true, slug: true, logo: true } },
        vendor: { select: { id: true, storeName: true, storeSlug: true } },
        variations: { where: { isActive: true } },
        attributes: true,
        reviews: {
          include: {
            user: { select: { id: true, name: true, avatar: true } },
          },
          orderBy: { createdAt: 'desc' },
        },
        flashDeals: {
          where: { isActive: true, startDate: { lte: new Date() }, endDate: { gte: new Date() } },
        },
      },
    });

    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    // Calculate average rating
    const avgRating = product.reviews.length > 0
      ? product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length
      : 0;

    // Calculate discount price from flash deal
    const flashDeal = product.flashDeals[0];
    const discountPrice = flashDeal
      ? Math.round(product.price * (1 - flashDeal.discountPercent / 100))
      : null;

    // Get related products
    const relatedProducts = await db.product.findMany({
      where: {
        categoryId: product.categoryId,
        id: { not: product.id },
        isActive: true,
      },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        brand: { select: { id: true, name: true, slug: true } },
        reviews: { select: { rating: true } },
      },
      take: 8,
      orderBy: { createdAt: 'desc' },
    });

    const enrichedRelated = relatedProducts.map((p) => {
      const relAvgRating = p.reviews.length > 0
        ? p.reviews.reduce((sum, r) => sum + r.rating, 0) / p.reviews.length
        : 0;
      const { reviews, ...rest } = p;
      return {
        ...rest,
        images: parseJsonField(rest.images, []),
        tags: parseJsonField(rest.tags, []),
        avgRating: Math.round(relAvgRating * 10) / 10,
        reviewCount: p.reviews.length,
      };
    });

    // Parse JSON fields in reviews
    const parsedReviews = product.reviews.map((r) => ({
      ...r,
      images: parseJsonField(r.images, []),
    }));

    // Parse JSON fields in variations
    const parsedVariations = product.variations.map((v) => ({
      ...v,
      attributes: parseJsonField(v.attributes, {}),
    }));

    return NextResponse.json({
      product: {
        ...product,
        images: parseJsonField(product.images, []),
        tags: parseJsonField(product.tags, []),
        dimensions: parseJsonField(product.dimensions, null),
        reviews: parsedReviews,
        variations: parsedVariations,
        avgRating: Math.round(avgRating * 10) / 10,
        reviewCount: product.reviews.length,
        discountPrice,
        flashDeal: flashDeal || null,
      },
      relatedProducts: enrichedRelated,
    });
  } catch (error) {
    console.error('Error fetching product:', error);
    return NextResponse.json({ error: 'Failed to fetch product' }, { status: 500 });
  }
}
