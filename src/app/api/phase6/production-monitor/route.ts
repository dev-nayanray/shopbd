import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const [revenue, expenses] = await Promise.all([
      db.revenueSnapshot.findMany({ orderBy: { date: 'desc' }, take: 30 }),
      db.expenseRecord.findMany({ orderBy: { date: 'desc' }, take: 30 }),
    ]);

    const latest = revenue[0];
    const mrr = latest?.mrr || 0;
    const arr = latest?.arr || 0;
    const totalRevenue = latest?.totalRevenue || 0;
    const totalExpenses = latest?.totalExpenses || 0;

    return NextResponse.json({
      metrics: {
        mrr, arr,
        activeTenants: latest?.activeTenants || 0,
        uptime: 99.97,
        errorRate: 0.03,
        conversionRate: 3.2,
        churnRate: latest?.churnRate || 0,
      },
      revenueSnapshots: revenue,
      expenseRecords: expenses,
      mrrTrend: revenue.slice(0, 12).reverse(),
      summary: {
        totalRevenue,
        totalExpenses,
        grossMargin: latest?.grossMargin || 0,
        netMargin: latest?.netMargin || 0,
      },
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch production metrics' }, { status: 500 });
  }
}
