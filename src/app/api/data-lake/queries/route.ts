import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status');
    const tenantId = searchParams.get('tenantId');

    const where: Record<string, unknown> = {};
    if (status) where.status = status;
    if (tenantId) where.tenantId = tenantId;

    const queries = await db.dataWarehouseQuery.findMany({
      where,
      orderBy: { updatedAt: 'desc' },
    });

    return NextResponse.json({ queries });
  } catch (error) {
    console.error('Data Lake Queries GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch queries' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { tenantId, name, description, sql, schedule } = body;

    if (!name || !sql) {
      return NextResponse.json({ error: 'name and sql are required' }, { status: 400 });
    }

    const query = await db.dataWarehouseQuery.create({
      data: {
        tenantId,
        name,
        description,
        sql,
        schedule,
        status: 'active',
      },
    });

    return NextResponse.json({ query }, { status: 201 });
  } catch (error) {
    console.error('Data Lake Queries POST error:', error);
    return NextResponse.json({ error: 'Failed to create query' }, { status: 500 });
  }
}
