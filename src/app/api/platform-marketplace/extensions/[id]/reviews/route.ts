import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(req.url);
    const limit = parseInt(searchParams.get('limit') || '20');

    const reviews = await db.marketplaceReview.findMany({
      where: { extensionId: id },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });

    return NextResponse.json({ reviews });
  } catch (error) {
    console.error('Extension Reviews GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch reviews' }, { status: 500 });
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { userId, rating, title, content } = body;

    if (!userId || !rating) {
      return NextResponse.json({ error: 'userId and rating are required' }, { status: 400 });
    }

    if (rating < 1 || rating > 5) {
      return NextResponse.json({ error: 'Rating must be between 1 and 5' }, { status: 400 });
    }

    const extension = await db.marketplaceExtension.findUnique({ where: { id } });
    if (!extension) {
      return NextResponse.json({ error: 'Extension not found' }, { status: 404 });
    }

    const review = await db.marketplaceReview.create({
      data: {
        extensionId: id,
        userId,
        rating,
        title,
        content,
      },
    });

    // Update extension rating and review count
    const allReviews = await db.marketplaceReview.findMany({ where: { extensionId: id } });
    const avgRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;

    await db.marketplaceExtension.update({
      where: { id },
      data: {
        rating: Math.round(avgRating * 10) / 10,
        reviewCount: allReviews.length,
      },
    });

    return NextResponse.json({ review }, { status: 201 });
  } catch (error) {
    console.error('Extension Reviews POST error:', error);
    return NextResponse.json({ error: 'Failed to create review' }, { status: 500 });
  }
}
