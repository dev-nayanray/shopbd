import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const environment = searchParams.get('environment');
    const status = searchParams.get('status');
    const tenantId = searchParams.get('tenantId');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: Record<string, unknown> = {};
    if (environment) where.environment = environment;
    if (status) where.status = status;
    if (tenantId) where.tenantId = tenantId;

    const deployments = await db.deploymentRecord.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: limit,
    });

    return NextResponse.json({ deployments });
  } catch (error) {
    console.error('DevOps Deployments GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch deployments' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { tenantId, environment, version, strategy, deployedBy, config, rollbackVersion } = body;

    if (!environment || !version) {
      return NextResponse.json({ error: 'environment and version are required' }, { status: 400 });
    }

    const deployment = await db.deploymentRecord.create({
      data: {
        tenantId,
        environment,
        version,
        strategy: strategy || 'rolling',
        deployedBy,
        config: config ? (typeof config === 'string' ? config : JSON.stringify(config)) : null,
        rollbackVersion,
        status: 'pending',
      },
    });

    return NextResponse.json({ deployment }, { status: 201 });
  } catch (error) {
    console.error('DevOps Deployments POST error:', error);
    return NextResponse.json({ error: 'Failed to trigger deployment' }, { status: 500 });
  }
}
