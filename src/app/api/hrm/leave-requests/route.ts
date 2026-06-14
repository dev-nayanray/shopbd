import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const employeeId = url.searchParams.get('employeeId');
    const status = url.searchParams.get('status');

    const where: Record<string, unknown> = {};
    if (employeeId) where.employeeId = employeeId;
    if (status) where.status = status;

    const leaves = await db.leaveRequest.findMany({
      where,
      include: { employee: { select: { firstName: true, lastName: true, employeeId: true } } },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(leaves);
  } catch (error) {
    console.error('[HRM_LEAVE_GET]', error);
    return NextResponse.json({ error: 'Failed to fetch leave requests' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { employeeId, type, startDate, endDate, totalDays, reason } = body;

    if (!employeeId || !type || !startDate || !endDate) {
      return NextResponse.json({ error: 'employeeId, type, startDate, and endDate are required' }, { status: 400 });
    }

    const leave = await db.leaveRequest.create({
      data: {
        employeeId,
        type,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        totalDays: totalDays || 1,
        reason,
      },
    });

    return NextResponse.json(leave, { status: 201 });
  } catch (error) {
    console.error('[HRM_LEAVE_POST]', error);
    return NextResponse.json({ error: 'Failed to create leave request' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, status, approvedBy } = body;

    if (!id || !status) {
      return NextResponse.json({ error: 'id and status are required' }, { status: 400 });
    }

    if (!['approved', 'rejected', 'cancelled'].includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }

    const leave = await db.leaveRequest.update({
      where: { id },
      data: {
        status,
        approvedBy,
        approvedAt: new Date(),
      },
    });

    return NextResponse.json(leave);
  } catch (error) {
    console.error('[HRM_LEAVE_PUT]', error);
    return NextResponse.json({ error: 'Failed to update leave request' }, { status: 500 });
  }
}
