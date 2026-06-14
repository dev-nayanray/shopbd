import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const tenantId = searchParams.get('tenantId');
    const strategy = searchParams.get('strategy');

    const where: Record<string, unknown> = {};
    if (tenantId) where.tenantId = tenantId;
    if (strategy) where.strategy = strategy;

    const plans = await db.disasterRecoveryPlan.findMany({
      where,
      orderBy: { updatedAt: 'desc' },
    });

    return NextResponse.json({ plans });
  } catch (error) {
    console.error('DevOps Disaster Recovery GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch DR plans' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { tenantId, name, rpo, rto, strategy, config } = body;

    if (!name || !strategy || rpo === undefined || rto === undefined) {
      return NextResponse.json({ error: 'name, strategy, rpo, and rto are required' }, { status: 400 });
    }

    const plan = await db.disasterRecoveryPlan.create({
      data: {
        tenantId,
        name,
        rpo: parseInt(String(rpo)),
        rto: parseInt(String(rto)),
        strategy,
        config: config ? (typeof config === 'string' ? config : JSON.stringify(config)) : '{}',
        status: 'active',
      },
    });

    return NextResponse.json({ plan }, { status: 201 });
  } catch (error) {
    console.error('DevOps Disaster Recovery POST error:', error);
    return NextResponse.json({ error: 'Failed to create DR plan' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, action } = body;

    if (!id) {
      return NextResponse.json({ error: 'id is required' }, { status: 400 });
    }

    const existing = await db.disasterRecoveryPlan.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'DR plan not found' }, { status: 404 });
    }

    // Test action
    if (action === 'test') {
      const plan = await db.disasterRecoveryPlan.update({
        where: { id },
        data: {
          lastTestedAt: new Date(),
          status: 'active', // Reset from testing back to active
        },
      });
      return NextResponse.json({ plan, tested: true });
    }

    // General update
    const plan = await db.disasterRecoveryPlan.update({
      where: { id },
      data: {
        name: body.name,
        rpo: body.rpo !== undefined ? parseInt(String(body.rpo)) : undefined,
        rto: body.rto !== undefined ? parseInt(String(body.rto)) : undefined,
        strategy: body.strategy,
        config: body.config ? (typeof body.config === 'string' ? body.config : JSON.stringify(body.config)) : undefined,
        status: body.status,
      },
    });

    return NextResponse.json({ plan });
  } catch (error) {
    console.error('DevOps Disaster Recovery PUT error:', error);
    return NextResponse.json({ error: 'Failed to update DR plan' }, { status: 500 });
  }
}
