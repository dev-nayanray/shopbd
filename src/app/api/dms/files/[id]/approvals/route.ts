import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: fileId } = await params;
    const approvals = await db.dmsApproval.findMany({
      where: { fileId },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(approvals);
  } catch (error) {
    console.error('[DMS_FILE_APPROVALS_GET]', error);
    return NextResponse.json({ error: 'Failed to fetch approvals' }, { status: 500 });
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: fileId } = await params;
    const body = await req.json();
    const { requestedBy, approvedBy, status, comment } = body;

    const approval = await db.dmsApproval.create({
      data: {
        fileId,
        requestedBy,
        approvedBy,
        status: status || 'pending',
        comment,
      },
    });

    return NextResponse.json(approval, { status: 201 });
  } catch (error) {
    console.error('[DMS_FILE_APPROVALS_POST]', error);
    return NextResponse.json({ error: 'Failed to create approval' }, { status: 500 });
  }
}
