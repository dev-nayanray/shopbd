import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const dashboardId = searchParams.get('dashboardId');

    const where: Record<string, unknown> = {};
    if (dashboardId) where.dashboardId = dashboardId;

    const widgets = await db.biWidget.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ widgets });
  } catch (error) {
    console.error('BI Widgets GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch widgets' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const widget = await db.biWidget.create({
      data: {
        dashboardId: body.dashboardId,
        type: body.type,
        title: body.title,
        config: body.config || '{}',
        position: body.position || '{}',
        refreshInterval: body.refreshInterval ?? 300,
      },
    });
    return NextResponse.json(widget, { status: 201 });
  } catch (error) {
    console.error('BI Widgets POST error:', error);
    return NextResponse.json({ error: 'Failed to create widget' }, { status: 500 });
  }
}
