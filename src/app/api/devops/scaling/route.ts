import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const tenantId = searchParams.get('tenantId');
    const isActive = searchParams.get('isActive');

    const where: Record<string, unknown> = {};
    if (tenantId) where.tenantId = tenantId;
    if (isActive !== null) where.isActive = isActive === 'true';

    const policies = await db.scalingPolicy.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ policies });
  } catch (error) {
    console.error('DevOps Scaling GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch scaling policies' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { tenantId, name, metric, targetValue, minReplicas, maxReplicas, cooldownSeconds, isActive } = body;

    if (!name || !metric || targetValue === undefined) {
      return NextResponse.json({ error: 'name, metric, and targetValue are required' }, { status: 400 });
    }

    const policy = await db.scalingPolicy.create({
      data: {
        tenantId,
        name,
        metric,
        targetValue: parseFloat(String(targetValue)),
        minReplicas: minReplicas || 1,
        maxReplicas: maxReplicas || 10,
        cooldownSeconds: cooldownSeconds || 300,
        isActive: isActive !== undefined ? isActive : true,
      },
    });

    return NextResponse.json({ policy }, { status: 201 });
  } catch (error) {
    console.error('DevOps Scaling POST error:', error);
    return NextResponse.json({ error: 'Failed to create scaling policy' }, { status: 500 });
  }
}
