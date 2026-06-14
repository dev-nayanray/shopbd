import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const type = searchParams.get('type');

    const where: Record<string, unknown> = {};
    if (category) where.category = category;
    if (type) where.type = type;
    where.isDismissed = false;

    const insights = await db.aiInsight.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    return NextResponse.json({ insights });
  } catch (error) {
    console.error('Copilot Insights GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch insights' }, { status: 500 });
  }
}
