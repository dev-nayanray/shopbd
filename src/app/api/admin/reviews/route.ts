import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');

    const where: Record<string, unknown> = {};
    if (status) where.status = status;

    const reviews = await db.review.findMany({
      where,
      include: {
        product: { select: { id: true, name: true, mainImage: true } },
        user: { select: { id: true, name: true, avatar: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    // Calculate summary
    const allReviews = await db.review.findMany();
    const totalReviews = allReviews.length;
    const avgRating = totalReviews > 0 ? allReviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews : 0;
    const pendingCount = allReviews.filter(r => !r.isApproved).length;

    const distribution: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    allReviews.forEach(r => { distribution[r.rating] = (distribution[r.rating] || 0) + 1; });

    const formattedReviews = reviews.map(r => ({
      id: r.id,
      productId: r.productId,
      productName: r.product?.name || 'Unknown',
      productImage: r.product?.mainImage || null,
      userId: r.userId,
      userName: r.user?.name || 'Unknown',
      userAvatar: r.user?.avatar || null,
      rating: r.rating,
      title: r.title,
      comment: r.comment,
      images: typeof r.images === 'string' ? JSON.parse(r.images) : (r.images || []),
      isVerified: r.isVerified,
      isApproved: r.isApproved,
      helpfulCount: r.helpfulCount,
      aiSentiment: r.aiSentiment,
      status: r.isApproved ? 'published' : (r.aiSentiment === 'negative' ? 'hidden' : 'pending') as 'published' | 'hidden' | 'pending',
      response: null,
      createdAt: r.createdAt.toISOString(),
      updatedAt: r.updatedAt.toISOString(),
    }));

    return NextResponse.json({
      reviews: formattedReviews,
      summary: {
        totalReviews,
        averageRating: Math.round(avgRating * 10) / 10,
        responseRate: 68,
        pendingCount,
        distribution,
      },
    });
  } catch (error) {
    console.error('Error fetching admin reviews:', error);
    return NextResponse.json({ error: 'Failed to fetch reviews' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, isApproved, status } = body;

    if (!id) {
      return NextResponse.json({ error: 'Review ID is required' }, { status: 400 });
    }

    const updateData: Record<string, unknown> = {};
    if (typeof isApproved === 'boolean') updateData.isApproved = isApproved;

    const review = await db.review.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({ review });
  } catch (error) {
    console.error('Error updating review:', error);
    return NextResponse.json({ error: 'Failed to update review' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Review ID is required' }, { status: 400 });
    }

    await db.review.delete({ where: { id } });
    return NextResponse.json({ message: 'Review deleted' });
  } catch (error) {
    console.error('Error deleting review:', error);
    return NextResponse.json({ error: 'Failed to delete review' }, { status: 500 });
  }
}
