import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type') || 'balance_sheet'; // balance_sheet, income_statement, cash_flow
    const periodStart = searchParams.get('periodStart') || '';
    const periodEnd = searchParams.get('periodEnd') || '';

    if (periodStart && periodEnd) {
      // Return generated statement from DB
      const statement = await db.financialStatement.findFirst({
        where: {
          type,
          periodStart: { lte: new Date(periodStart) },
          periodEnd: { gte: new Date(periodEnd) },
        },
        orderBy: { generatedAt: 'desc' },
      });

      if (statement) {
        return NextResponse.json({ statement, source: 'database' });
      }
    }

    // Generate statement on the fly
    const accounts = await db.chartOfAccount.findMany({
      where: { isActive: true },
      orderBy: [{ type: 'asc' }, { code: 'asc' }],
    });

    if (type === 'balance_sheet') {
      const assets = accounts.filter((a) => a.type === 'asset');
      const liabilities = accounts.filter((a) => a.type === 'liability');
      const equity = accounts.filter((a) => a.type === 'equity');

      const totalAssets = assets.reduce((sum, a) => sum + a.balance, 0);
      const totalLiabilities = liabilities.reduce((sum, a) => sum + a.balance, 0);
      const totalEquity = equity.reduce((sum, a) => sum + a.balance, 0);

      const data = {
        assets: assets.map((a) => ({ code: a.code, name: a.name, balance: a.balance })),
        liabilities: liabilities.map((a) => ({ code: a.code, name: a.name, balance: a.balance })),
        equity: equity.map((a) => ({ code: a.code, name: a.name, balance: a.balance })),
        totalAssets,
        totalLiabilities,
        totalEquity,
        totalLiabilitiesAndEquity: totalLiabilities + totalEquity,
        isBalanced: Math.abs(totalAssets - (totalLiabilities + totalEquity)) < 0.01,
      };

      // Save to DB if period provided
      if (periodStart && periodEnd) {
        const saved = await db.financialStatement.create({
          data: {
            type,
            periodStart: new Date(periodStart),
            periodEnd: new Date(periodEnd),
            data: JSON.stringify(data),
          },
        });
        return NextResponse.json({ statement: saved, data, source: 'generated' });
      }

      return NextResponse.json({ data, source: 'generated' });
    } else if (type === 'income_statement') {
      const revenue = accounts.filter((a) => a.type === 'revenue');
      const expenses = accounts.filter((a) => a.type === 'expense');

      const totalRevenue = revenue.reduce((sum, a) => sum + a.balance, 0);
      const totalExpenses = expenses.reduce((sum, a) => sum + a.balance, 0);

      const data = {
        revenue: revenue.map((a) => ({ code: a.code, name: a.name, balance: a.balance })),
        expenses: expenses.map((a) => ({ code: a.code, name: a.name, balance: a.balance })),
        totalRevenue,
        totalExpenses,
        netIncome: totalRevenue - totalExpenses,
      };

      if (periodStart && periodEnd) {
        const saved = await db.financialStatement.create({
          data: {
            type,
            periodStart: new Date(periodStart),
            periodEnd: new Date(periodEnd),
            data: JSON.stringify(data),
          },
        });
        return NextResponse.json({ statement: saved, data, source: 'generated' });
      }

      return NextResponse.json({ data, source: 'generated' });
    } else {
      // Cash flow - simplified
      const data = {
        operatingActivities: { total: 0, items: [] as { code: string; name: string; balance: number }[] },
        investingActivities: { total: 0, items: [] as { code: string; name: string; balance: number }[] },
        financingActivities: { total: 0, items: [] as { code: string; name: string; balance: number }[] },
        netCashFlow: 0,
      };

      if (periodStart && periodEnd) {
        const saved = await db.financialStatement.create({
          data: {
            type,
            periodStart: new Date(periodStart),
            periodEnd: new Date(periodEnd),
            data: JSON.stringify(data),
          },
        });
        return NextResponse.json({ statement: saved, data, source: 'generated' });
      }

      return NextResponse.json({ data, source: 'generated' });
    }
  } catch (error) {
    console.error('ERP financial statements GET error:', error);
    return NextResponse.json({ error: 'Failed to generate financial statement' }, { status: 500 });
  }
}
