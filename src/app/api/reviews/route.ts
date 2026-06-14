import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const productId = searchParams.get('productId');

    if (!productId) {
      return NextResponse.json({ error: 'productId is required' }, { status: 400 });
    }

    const reviews = await db.review.findMany({
      where: { productId, isApproved: true },
      include: {
        user: { select: { id: true, name: true, avatar: true } },
        helpfuls: { select: { userId: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Calculate rating distribution
    const ratingDistribution: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    let totalRating = 0;
    reviews.forEach((r) => {
      ratingDistribution[r.rating] = (ratingDistribution[r.rating] || 0) + 1;
      totalRating += r.rating;
    });
    const avgRating = reviews.length > 0 ? totalRating / reviews.length : 0;

    return NextResponse.json({
      reviews,
      summary: {
        totalReviews: reviews.length,
        avgRating: Math.round(avgRating * 10) / 10,
        distribution: ratingDistribution,
      },
    });
  } catch (error) {
    console.error('Error fetching reviews:', error);
    return NextResponse.json({ error: 'Failed to fetch reviews' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { productId, userId, rating, title, comment, images } = body;

    if (!productId || !userId || !rating || !comment) {
      return NextResponse.json({ error: 'productId, userId, rating, and comment are required' }, { status: 400 });
    }

    if (rating < 1 || rating > 5) {
      return NextResponse.json({ error: 'Rating must be between 1 and 5' }, { status: 400 });
    }

    // Check if user already reviewed this product
    const existingReview = await db.review.findUnique({
      where: { productId_userId: { productId, userId } },
    });

    if (existingReview) {
      return NextResponse.json({ error: 'You have already reviewed this product' }, { status: 409 });
    }

    const review = await db.review.create({
      data: {
        productId,
        userId,
        rating,
        title: title || null,
        comment,
        images: images ? JSON.stringify(images) : '[]',
        isVerified: false,
        isApproved: false,
      },
      include: {
        user: { select: { id: true, name: true, avatar: true } },
      },
    });

    return NextResponse.json({ review, message: 'Review submitted and pending approval' }, { status: 201 });
  } catch (error) {
    console.error('Error creating review:', error);
    return NextResponse.json({ error: 'Failed to create review' }, { status: 500 });
  }
}
