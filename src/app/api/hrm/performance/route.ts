import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const employeeId = url.searchParams.get('employeeId');
    const period = url.searchParams.get('period');
    const status = url.searchParams.get('status');

    const where: Record<string, unknown> = {};
    if (employeeId) where.employeeId = employeeId;
    if (period) where.period = period;
    if (status) where.status = status;

    const reviews = await db.performanceReview.findMany({
      where,
      include: { employee: { select: { firstName: true, lastName: true, employeeId: true } } },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(reviews);
  } catch (error) {
    console.error('[HRM_PERFORMANCE_GET]', error);
    return NextResponse.json({ error: 'Failed to fetch performance reviews' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { employeeId, reviewerId, period, rating, goals, feedback } = body;

    if (!employeeId || !period) {
      return NextResponse.json({ error: 'employeeId and period are required' }, { status: 400 });
    }

    const review = await db.performanceReview.create({
      data: {
        employeeId,
        reviewerId,
        period,
        rating: rating || 0,
        goals,
        feedback,
      },
    });

    return NextResponse.json(review, { status: 201 });
  } catch (error) {
    console.error('[HRM_PERFORMANCE_POST]', error);
    return NextResponse.json({ error: 'Failed to create performance review' }, { status: 500 });
  }
}
