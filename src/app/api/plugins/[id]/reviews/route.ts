import { NextRequest, NextResponse } from 'next/server';
import { observability } from '@/lib/observability';
import { pluginStore } from '@/lib/plugins/store';

// ============ GET: Get Reviews for a Plugin ============

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const startTime = Date.now();

  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const sortBy = (searchParams.get('sortBy') || 'newest') as 'newest' | 'helpful' | 'rating';

    const result = pluginStore.getPluginReviews(id, { page, limit, sortBy });

    observability.measureApiResponse('GET', '/api/plugins/[id]/reviews', 200, Date.now() - startTime);
    return NextResponse.json({
      success: true,
      data: result.reviews,
      pagination: result.pagination,
    });
  } catch (error) {
    observability.measureApiResponse('GET', '/api/plugins/[id]/reviews', 500, Date.now() - startTime);
    console.error('Error fetching plugin reviews:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch plugin reviews' },
      { status: 500 }
    );
  }
}

// ============ POST: Add a Review for a Plugin ============

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const startTime = Date.now();

  try {
    const { id } = await params;
    const body = await request.json();
    const { userId, userName, rating, title, comment } = body;

    if (!userId || !userName) {
      observability.measureApiResponse('POST', '/api/plugins/[id]/reviews', 400, Date.now() - startTime);
      return NextResponse.json(
        { success: false, error: 'userId and userName are required' },
        { status: 400 }
      );
    }

    if (!rating || !comment) {
      observability.measureApiResponse('POST', '/api/plugins/[id]/reviews', 400, Date.now() - startTime);
      return NextResponse.json(
        { success: false, error: 'rating and comment are required' },
        { status: 400 }
      );
    }

    const result = await pluginStore.addPluginReview(id, userId, userName, {
      rating,
      title,
      comment,
    });

    if (!result.success) {
      observability.measureApiResponse('POST', '/api/plugins/[id]/reviews', 400, Date.now() - startTime);
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 400 }
      );
    }

    observability.measureApiResponse('POST', '/api/plugins/[id]/reviews', 201, Date.now() - startTime);
    return NextResponse.json({
      success: true,
      data: result.review,
    }, { status: 201 });
  } catch (error) {
    observability.measureApiResponse('POST', '/api/plugins/[id]/reviews', 500, Date.now() - startTime);
    console.error('Error adding plugin review:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to add plugin review' },
      { status: 500 }
    );
  }
}
