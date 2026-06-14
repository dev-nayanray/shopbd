import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const deployment = await db.deploymentRecord.findUnique({ where: { id } });

    if (!deployment) {
      return NextResponse.json({ error: 'Deployment not found' }, { status: 404 });
    }

    return NextResponse.json({ deployment });
  } catch (error) {
    console.error('DevOps Deployment GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch deployment' }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();

    const existing = await db.deploymentRecord.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'Deployment not found' }, { status: 404 });
    }

    // If rolling back
    if (body.action === 'rollback') {
      const deployment = await db.deploymentRecord.update({
        where: { id },
        data: {
          status: 'rolled_back',
          rollbackVersion: body.rollbackVersion || existing.rollbackVersion || existing.version,
        },
      });
      return NextResponse.json({ deployment });
    }

    // General update
    const deployment = await db.deploymentRecord.update({
      where: { id },
      data: {
        status: body.status,
        deployedAt: body.status === 'deployed' ? new Date() : undefined,
        config: body.config ? (typeof body.config === 'string' ? body.config : JSON.stringify(body.config)) : undefined,
      },
    });

    return NextResponse.json({ deployment });
  } catch (error) {
    console.error('DevOps Deployment PUT error:', error);
    return NextResponse.json({ error: 'Failed to update deployment' }, { status: 500 });
  }
}
