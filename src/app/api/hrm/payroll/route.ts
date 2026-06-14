import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const period = url.searchParams.get('period');
    const status = url.searchParams.get('status');
    const runId = url.searchParams.get('runId');

    if (runId) {
      const items = await db.payrollItem.findMany({
        where: { payrollRunId: runId },
      });
      // Enrich with employee data
      const enriched = await Promise.all(items.map(async (item) => {
        const employee = await db.employee.findUnique({
          where: { id: item.employeeId },
          select: { firstName: true, lastName: true, employeeId: true },
        });
        return { ...item, employee };
      }));
      return NextResponse.json(enriched);
    }

    const where: Record<string, unknown> = {};
    if (period) where.period = period;
    if (status) where.status = status;

    const runs = await db.payrollRun.findMany({
      where,
      include: {
        _count: { select: { items: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(runs);
  } catch (error) {
    console.error('[HRM_PAYROLL_GET]', error);
    return NextResponse.json({ error: 'Failed to fetch payroll' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { period } = body;

    if (!period) {
      return NextResponse.json({ error: 'Period is required (e.g., "2024-01")' }, { status: 400 });
    }

    const employees = await db.employee.findMany({
      where: { status: 'active' },
    });

    const totalGross = employees.reduce((sum: number, e: { salary: number }) => sum + e.salary, 0);
    const totalDeductions = 0;
    const totalNet = totalGross - totalDeductions;

    const run = await db.payrollRun.create({
      data: {
        period,
        status: 'draft',
        totalGross,
        totalDeductions,
        totalNet,
      },
    });

    const items = await Promise.all(
      employees.map((e: { id: string; salary: number }) =>
        db.payrollItem.create({
          data: {
            payrollRunId: run.id,
            employeeId: e.id,
            basicSalary: e.salary,
            netPay: e.salary,
          },
        })
      )
    );

    return NextResponse.json({ run, items }, { status: 201 });
  } catch (error) {
    console.error('[HRM_PAYROLL_POST]', error);
    return NextResponse.json({ error: 'Failed to create payroll run' }, { status: 500 });
  }
}
