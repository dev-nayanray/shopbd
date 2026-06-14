import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const department = url.searchParams.get('department');
    const status = url.searchParams.get('status');
    const search = url.searchParams.get('search');

    const where: Record<string, unknown> = {};
    if (department) where.department = department;
    if (status) where.status = status;
    if (search) {
      where.OR = [
        { firstName: { contains: search } },
        { lastName: { contains: search } },
        { email: { contains: search } },
        { employeeId: { contains: search } },
      ];
    }

    const employees = await db.employee.findMany({
      where,
      include: {
        _count: { select: { attendance: true, leaveRequests: true, performanceReviews: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(employees);
  } catch (error) {
    console.error('[HRM_EMPLOYEES_GET]', error);
    return NextResponse.json({ error: 'Failed to fetch employees' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { employeeId, firstName, lastName, email, phone, department, position, hireDate, salary, reportingTo, taxId } = body;

    if (!employeeId || !firstName || !lastName || !email) {
      return NextResponse.json({ error: 'employeeId, firstName, lastName, and email are required' }, { status: 400 });
    }

    const employee = await db.employee.create({
      data: {
        employeeId,
        firstName,
        lastName,
        email,
        phone,
        department,
        position,
        hireDate: hireDate ? new Date(hireDate) : new Date(),
        salary: salary || 0,
        reportingTo,
        taxId,
      },
    });

    return NextResponse.json(employee, { status: 201 });
  } catch (error) {
    console.error('[HRM_EMPLOYEES_POST]', error);
    return NextResponse.json({ error: 'Failed to create employee' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, ...data } = body;

    if (!id) {
      return NextResponse.json({ error: 'Employee ID is required' }, { status: 400 });
    }

    if (data.hireDate) data.hireDate = new Date(data.hireDate);
    if (data.terminationDate) data.terminationDate = new Date(data.terminationDate);

    const employee = await db.employee.update({
      where: { id },
      data,
    });

    return NextResponse.json(employee);
  } catch (error) {
    console.error('[HRM_EMPLOYEES_PUT]', error);
    return NextResponse.json({ error: 'Failed to update employee' }, { status: 500 });
  }
}
