import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const employeeId = url.searchParams.get('employeeId');
    const date = url.searchParams.get('date');
    const startDate = url.searchParams.get('startDate');
    const endDate = url.searchParams.get('endDate');

    const where: Record<string, unknown> = {};
    if (employeeId) where.employeeId = employeeId;
    if (date) {
      const d = new Date(date);
      const next = new Date(d);
      next.setDate(next.getDate() + 1);
      where.date = { gte: d, lt: next };
    }
    if (startDate && endDate) {
      where.date = { gte: new Date(startDate), lte: new Date(endDate) };
    }

    const attendance = await db.attendance.findMany({
      where,
      include: { employee: { select: { firstName: true, lastName: true, employeeId: true } } },
      orderBy: { date: 'desc' },
    });

    return NextResponse.json(attendance);
  } catch (error) {
    console.error('[HRM_ATTENDANCE_GET]', error);
    return NextResponse.json({ error: 'Failed to fetch attendance' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { employeeId, action, notes } = body;

    if (!employeeId || !action) {
      return NextResponse.json({ error: 'employeeId and action (check-in/check-out) are required' }, { status: 400 });
    }

    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const endOfDay = new Date(startOfDay);
    endOfDay.setDate(endOfDay.getDate() + 1);

    const existing = await db.attendance.findFirst({
      where: {
        employeeId,
        date: { gte: startOfDay, lt: endOfDay },
      },
    });

    if (action === 'check-in') {
      if (existing) {
        return NextResponse.json({ error: 'Already checked in today' }, { status: 400 });
      }
      const record = await db.attendance.create({
        data: {
          employeeId,
          date: startOfDay,
          checkIn: new Date(),
          status: 'present',
          notes,
        },
      });
      return NextResponse.json(record, { status: 201 });
    }

    if (action === 'check-out') {
      if (!existing) {
        return NextResponse.json({ error: 'No check-in record found for today' }, { status: 400 });
      }
      const checkOut = new Date();
      const checkIn = existing.checkIn ? new Date(existing.checkIn) : checkOut;
      const diffMs = checkOut.getTime() - checkIn.getTime();
      const workHours = Math.round((diffMs / (1000 * 60 * 60)) * 100) / 100;

      const record = await db.attendance.update({
        where: { id: existing.id },
        data: {
          checkOut,
          workHours,
          notes: notes || existing.notes,
        },
      });
      return NextResponse.json(record);
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('[HRM_ATTENDANCE_POST]', error);
    return NextResponse.json({ error: 'Failed to process attendance' }, { status: 500 });
  }
}
