import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const [revenue, expenses] = await Promise.all([
      db.revenueSnapshot.findMany({ orderBy: { date: 'desc' }, take: 30 }),
      db.expenseRecord.findMany({ orderBy: { date: 'desc' }, take: 30 }),
    ]);

    return NextResponse.json({
      revenue,
      expenses,
      pnl: {
        totalRevenue: revenue[0]?.totalRevenue || 0,
        totalExpenses: revenue[0]?.totalExpenses || 0,
        grossMargin: revenue[0]?.grossMargin || 0,
        netMargin: revenue[0]?.netMargin || 0,
      },
      unitEconomics: {
        revenuePerTenant: 380,
        costPerTenant: 157,
        marginPerTenant: 223,
        ltv: 4560,
        cac: 127,
      },
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch finance data' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const expense = await db.expenseRecord.create({ data: body });
    return NextResponse.json(expense, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create expense' }, { status: 500 });
  }
}
