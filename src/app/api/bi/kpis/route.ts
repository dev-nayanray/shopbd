import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const mode = searchParams.get('mode') || 'definitions';
    const kpiId = searchParams.get('kpiId');

    if (mode === 'snapshots' && kpiId) {
      const snapshots = await db.kpiSnapshot.findMany({
        where: { kpiId },
        orderBy: { period: 'desc' },
        take: 30,
      });
      return NextResponse.json({ snapshots });
    }

    // Default: return KPI definitions
    const category = searchParams.get('category');
    const where: Record<string, unknown> = {};
    if (category) where.category = category;

    const definitions = await db.kpiDefinition.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ definitions });
  } catch (error) {
    console.error('BI KPIs GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch KPIs' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (body.mode === 'snapshot') {
      const snapshot = await db.kpiSnapshot.create({
        data: {
          kpiId: body.kpiId,
          period: new Date(body.period),
          value: body.value,
          target: body.target,
          previousValue: body.previousValue,
        },
      });
      return NextResponse.json(snapshot, { status: 201 });
    }

    // Default: create KPI definition
    const definition = await db.kpiDefinition.create({
      data: {
        name: body.name,
        category: body.category || 'operations',
        formula: body.formula,
        target: body.target,
        unit: body.unit,
        frequency: body.frequency || 'daily',
      },
    });
    return NextResponse.json(definition, { status: 201 });
  } catch (error) {
    console.error('BI KPIs POST error:', error);
    return NextResponse.json({ error: 'Failed to create KPI' }, { status: 500 });
  }
}
