import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const productId = searchParams.get('productId');
    const method = searchParams.get('method');

    const where: Record<string, unknown> = {};
    if (productId) where.productId = productId;
    if (method) where.method = method;

    const forecasts = await db.demandForecast.findMany({
      where,
      orderBy: { periodStart: 'desc' },
      take: 50,
    });

    return NextResponse.json({ forecasts });
  } catch (error) {
    console.error('SCM DemandForecasts GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch demand forecasts' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const forecast = await db.demandForecast.create({
      data: {
        productId: body.productId,
        periodStart: new Date(body.periodStart),
        periodEnd: new Date(body.periodEnd),
        predictedDemand: body.predictedDemand,
        confidence: body.confidence ?? 0,
        method: body.method || 'ai',
      },
    });
    return NextResponse.json(forecast, { status: 201 });
  } catch (error) {
    console.error('SCM DemandForecasts POST error:', error);
    return NextResponse.json({ error: 'Failed to create demand forecast' }, { status: 500 });
  }
}
