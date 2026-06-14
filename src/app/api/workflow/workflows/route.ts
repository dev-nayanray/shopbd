import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const isActive = searchParams.get('isActive');

    const where: Record<string, unknown> = {};
    if (isActive !== null) where.isActive = isActive === 'true';

    const workflows = await db.workflow.findMany({
      where,
      include: {
        steps: { orderBy: { order: 'asc' } },
        _count: { select: { executions: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ workflows });
  } catch (error) {
    console.error('Workflow GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch workflows' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const workflow = await db.workflow.create({
      data: {
        name: body.name,
        description: body.description,
        trigger: body.trigger || '{}',
        isActive: body.isActive ?? true,
        createdBy: body.createdBy,
        steps: {
          create: (body.steps || []).map((step: { type: string; name: string; config: string; order: number }, idx: number) => ({
            type: step.type,
            name: step.name,
            config: step.config || '{}',
            order: step.order ?? idx,
          })),
        },
      },
      include: { steps: { orderBy: { order: 'asc' } } },
    });
    return NextResponse.json(workflow, { status: 201 });
  } catch (error) {
    console.error('Workflow POST error:', error);
    return NextResponse.json({ error: 'Failed to create workflow' }, { status: 500 });
  }
}
