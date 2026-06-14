import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');

    const where: Record<string, unknown> = {};
    if (type) where.type = type;

    const dashboards = await db.biDashboard.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ dashboards });
  } catch (error) {
    console.error('BI Dashboards GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch dashboards' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const dashboard = await db.biDashboard.create({
      data: {
        name: body.name,
        description: body.description,
        type: body.type || 'custom',
        layout: body.layout || '{}',
        isDefault: body.isDefault ?? false,
        ownerId: body.ownerId,
        visibility: body.visibility || 'private',
      },
    });
    return NextResponse.json(dashboard, { status: 201 });
  } catch (error) {
    console.error('BI Dashboards POST error:', error);
    return NextResponse.json({ error: 'Failed to create dashboard' }, { status: 500 });
  }
}
