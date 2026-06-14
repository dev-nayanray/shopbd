import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    // Verify workflow exists
    const workflow = await db.workflow.findUnique({
      where: { id },
      include: { steps: true },
    });
    if (!workflow) {
      return NextResponse.json({ error: 'Workflow not found' }, { status: 404 });
    }

    if (!workflow.isActive) {
      return NextResponse.json({ error: 'Workflow is not active' }, { status: 400 });
    }

    // Create execution record
    const execution = await db.workflowExecution.create({
      data: {
        workflowId: id,
        status: 'completed',
        triggerData: body.triggerData ? JSON.stringify(body.triggerData) : null,
        currentStep: workflow.steps ? (await db.workflowStep.count({ where: { workflowId: id } })) : 0,
        result: JSON.stringify({ message: 'Workflow executed successfully', triggeredAt: new Date().toISOString() }),
        completedAt: new Date(),
      },
    });

    // Update workflow execution count and last executed time
    await db.workflow.update({
      where: { id },
      data: {
        executionCount: { increment: 1 },
        lastExecutedAt: new Date(),
      },
    });

    return NextResponse.json(execution, { status: 201 });
  } catch (error) {
    console.error('Workflow Execute POST error:', error);
    return NextResponse.json({ error: 'Failed to execute workflow' }, { status: 500 });
  }
}
