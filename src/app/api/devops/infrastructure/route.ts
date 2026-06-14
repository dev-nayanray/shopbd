import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type');
    const environment = searchParams.get('environment');
    const tenantId = searchParams.get('tenantId');

    const where: Record<string, unknown> = {};
    if (type) where.type = type;
    if (environment) where.environment = environment;
    if (tenantId) where.tenantId = tenantId;

    const configs = await db.infrastructureConfig.findMany({
      where,
      orderBy: { updatedAt: 'desc' },
    });

    return NextResponse.json({ configs });
  } catch (error) {
    console.error('DevOps Infrastructure GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch infrastructure configs' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { tenantId, type, name, config, environment, version } = body;

    if (!type || !name || !config) {
      return NextResponse.json({ error: 'type, name, and config are required' }, { status: 400 });
    }

    const infraConfig = await db.infrastructureConfig.create({
      data: {
        tenantId,
        type,
        name,
        config: typeof config === 'string' ? config : JSON.stringify(config),
        environment,
        version,
      },
    });

    return NextResponse.json({ config: infraConfig }, { status: 201 });
  } catch (error) {
    console.error('DevOps Infrastructure POST error:', error);
    return NextResponse.json({ error: 'Failed to create infrastructure config' }, { status: 500 });
  }
}
