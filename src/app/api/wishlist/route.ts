import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: 'userId is required' }, { status: 400 });
    }

    const wishlistItems = await db.wishlistItem.findMany({
      where: { userId },
      include: {
        product: {
          include: {
            category: { select: { id: true, name: true, slug: true } },
            brand: { select: { id: true, name: true, slug: true } },
            reviews: { select: { rating: true } },
            flashDeals: {
              where: { isActive: true, startDate: { lte: new Date() }, endDate: { gte: new Date() } },
              select: { discountPercent: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const enrichedItems = wishlistItems.map((item) => {
      const avgRating = item.product.reviews.length > 0
        ? item.product.reviews.reduce((sum, r) => sum + r.rating, 0) / item.product.reviews.length
        : 0;
      const flashDeal = item.product.flashDeals[0];
      const discountPrice = flashDeal
        ? Math.round(item.product.price * (1 - flashDeal.discountPercent / 100))
        : null;

      const { reviews, flashDeals, ...productRest } = item.product;

      return {
        ...item,
        product: {
          ...productRest,
          avgRating: Math.round(avgRating * 10) / 10,
          reviewCount: item.product.reviews.length,
          discountPrice,
        },
      };
    });

    return NextResponse.json({ wishlistItems: enrichedItems });
  } catch (error) {
    console.error('Error fetching wishlist:', error);
    return NextResponse.json({ error: 'Failed to fetch wishlist' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, productId } = body;

    if (!userId || !productId) {
      return NextResponse.json({ error: 'userId and productId are required' }, { status: 400 });
    }

    // Check if already in wishlist
    const existing = await db.wishlistItem.findUnique({
      where: { userId_productId: { userId, productId } },
    });

    if (existing) {
      return NextResponse.json({ error: 'Product already in wishlist' }, { status: 409 });
    }

    const wishlistItem = await db.wishlistItem.create({
      data: { userId, productId },
      include: {
        product: { select: { id: true, name: true, slug: true, price: true, mainImage: true } },
      },
    });

    return NextResponse.json({ wishlistItem, message: 'Added to wishlist' }, { status: 201 });
  } catch (error) {
    console.error('Error adding to wishlist:', error);
    return NextResponse.json({ error: 'Failed to add to wishlist' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, productId } = body;

    if (!userId || !productId) {
      return NextResponse.json({ error: 'userId and productId are required' }, { status: 400 });
    }

    const wishlistItem = await db.wishlistItem.findUnique({
      where: { userId_productId: { userId, productId } },
    });

    if (!wishlistItem) {
      return NextResponse.json({ error: 'Wishlist item not found' }, { status: 404 });
    }

    await db.wishlistItem.delete({
      where: { id: wishlistItem.id },
    });

    return NextResponse.json({ message: 'Removed from wishlist' });
  } catch (error) {
    console.error('Error removing from wishlist:', error);
    return NextResponse.json({ error: 'Failed to remove from wishlist' }, { status: 500 });
  }
}
