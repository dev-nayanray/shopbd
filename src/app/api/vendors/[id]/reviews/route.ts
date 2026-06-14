import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const sort = searchParams.get('sort') || 'createdAt';
    const order = searchParams.get('order') || 'desc';

    const vendor = await db.vendorProfile.findUnique({ where: { id } });
    if (!vendor) {
      return NextResponse.json({ success: false, error: 'Vendor not found' }, { status: 404 });
    }

    const skip = (page - 1) * limit;
    const orderBy: Record<string, string> = { [sort]: order };

    const [reviews, total] = await Promise.all([
      db.vendorReview.findMany({
        where: { vendorId: id },
        include: {
          user: { select: { id: true, name: true, avatar: true } },
        },
        orderBy,
        skip,
        take: limit,
      }),
      db.vendorReview.count({ where: { vendorId: id } }),
    ]);

    return NextResponse.json({
      success: true,
      data: reviews,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Error fetching vendor reviews:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch vendor reviews' }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { userId, rating, comment, orderId } = body;

    if (!userId || !rating) {
      return NextResponse.json(
        { success: false, error: 'userId and rating are required' },
        { status: 400 }
      );
    }

    if (rating < 1 || rating > 5) {
      return NextResponse.json(
        { success: false, error: 'Rating must be between 1 and 5' },
        { status: 400 }
      );
    }

    const vendor = await db.vendorProfile.findUnique({ where: { id } });
    if (!vendor) {
      return NextResponse.json({ success: false, error: 'Vendor not found' }, { status: 404 });
    }

    const review = await db.vendorReview.create({
      data: {
        vendorId: id,
        userId,
        orderId: orderId || null,
        rating,
        comment: comment || null,
        isApproved: false,
      },
      include: {
        user: { select: { id: true, name: true, avatar: true } },
      },
    });

    // Recalculate vendor rating
    const allReviews = await db.vendorReview.findMany({
      where: { vendorId: id },
      select: { rating: true },
    });
    const avgRating = allReviews.length > 0
      ? Math.round((allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length) * 10) / 10
      : 0;

    await db.vendorProfile.update({
      where: { id },
      data: {
        rating: avgRating,
        totalReviews: allReviews.length,
      },
    });

    return NextResponse.json(
      { success: true, data: review, message: 'Review submitted successfully' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating vendor review:', error);
    return NextResponse.json({ success: false, error: 'Failed to create vendor review' }, { status: 500 });
  }
}
