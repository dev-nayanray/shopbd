import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

function parseJsonField(value: string | null | undefined, fallback: any = null) {
  if (!value) return fallback;
  try { return JSON.parse(value); } catch { return fallback; }
}

export async function GET() {
  try {
    const flashDeals = await db.flashDeal.findMany({
      where: {
        isActive: true,
        startDate: { lte: new Date() },
        endDate: { gte: new Date() },
      },
      include: {
        product: {
          include: {
            category: { select: { id: true, name: true, slug: true } },
            brand: { select: { id: true, name: true, slug: true } },
            reviews: { select: { rating: true } },
          },
        },
      },
      orderBy: { discountPercent: 'desc' },
    });

    const enrichedDeals = flashDeals.map((deal) => {
      const avgRating = deal.product.reviews.length > 0
        ? deal.product.reviews.reduce((sum, r) => sum + r.rating, 0) / deal.product.reviews.length
        : 0;
      const discountPrice = Math.round(deal.product.price * (1 - deal.discountPercent / 100));
      const soldPercentage = deal.maxQuantity
        ? Math.round((deal.soldQuantity / deal.maxQuantity) * 100)
        : 0;

      return {
        id: deal.id,
        discountPercent: deal.discountPercent,
        startDate: deal.startDate,
        endDate: deal.endDate,
        maxQuantity: deal.maxQuantity,
        soldQuantity: deal.soldQuantity,
        soldPercentage,
        product: {
          id: deal.product.id,
          name: deal.product.name,
          slug: deal.product.slug,
          shortDesc: deal.product.shortDesc,
          price: deal.product.price,
          comparePrice: deal.product.comparePrice,
          mainImage: deal.product.mainImage,
          images: parseJsonField(deal.product.images, []),
          stock: deal.product.stock,
          category: deal.product.category,
          brand: deal.product.brand,
          avgRating: Math.round(avgRating * 10) / 10,
          reviewCount: deal.product.reviews.length,
          discountPrice,
        },
      };
    });

    return NextResponse.json({ flashDeals: enrichedDeals });
  } catch (error) {
    console.error('Error fetching flash deals:', error);
    return NextResponse.json({ error: 'Failed to fetch flash deals' }, { status: 500 });
  }
}
