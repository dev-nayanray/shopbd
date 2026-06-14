import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const steps = await db.workflowStep.findMany({
      where: { workflowId: id },
      orderBy: { order: 'asc' },
    });

    return NextResponse.json({ steps });
  } catch (error) {
    console.error('Workflow Steps GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch steps' }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const step = await db.workflowStep.create({
      data: {
        workflowId: id,
        type: body.type,
        name: body.name,
        config: body.config || '{}',
        order: body.order ?? 0,
      },
    });

    return NextResponse.json(step, { status: 201 });
  } catch (error) {
    console.error('Workflow Steps POST error:', error);
    return NextResponse.json({ error: 'Failed to create step' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { stepId, ...data } = body;

    if (!stepId) {
      return NextResponse.json({ error: 'Step ID required' }, { status: 400 });
    }

    const step = await db.workflowStep.update({
      where: { id: stepId },
      data,
    });

    return NextResponse.json(step);
  } catch (error) {
    console.error('Workflow Steps PUT error:', error);
    return NextResponse.json({ error: 'Failed to update step' }, { status: 500 });
  }
}
