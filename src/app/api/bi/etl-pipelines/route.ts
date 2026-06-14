import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');

    const where: Record<string, unknown> = {};
    if (status) where.status = status;

    const pipelines = await db.etlPipeline.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ pipelines });
  } catch (error) {
    console.error('BI ETL Pipelines GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch ETL pipelines' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const pipeline = await db.etlPipeline.create({
      data: {
        name: body.name,
        source: body.source || '{}',
        transform: body.transform || '{}',
        destination: body.destination || '{}',
        schedule: body.schedule,
        status: body.status || 'active',
      },
    });
    return NextResponse.json(pipeline, { status: 201 });
  } catch (error) {
    console.error('BI ETL Pipelines POST error:', error);
    return NextResponse.json({ error: 'Failed to create ETL pipeline' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, action } = body;
    if (!id) return NextResponse.json({ error: 'Pipeline ID required' }, { status: 400 });

    if (action === 'run') {
      const pipeline = await db.etlPipeline.update({
        where: { id },
        data: {
          lastRunAt: new Date(),
          lastRunStatus: 'success',
        },
      });
      return NextResponse.json({ message: 'Pipeline triggered', pipeline });
    }

    const { id: _, action: __, ...data } = body;
    const pipeline = await db.etlPipeline.update({
      where: { id },
      data,
    });
    return NextResponse.json(pipeline);
  } catch (error) {
    console.error('BI ETL Pipelines PUT error:', error);
    return NextResponse.json({ error: 'Failed to update ETL pipeline' }, { status: 500 });
  }
}
