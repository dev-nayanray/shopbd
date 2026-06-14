import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const [leads, commissions, contracts] = await Promise.all([
      db.salesLead.findMany({ orderBy: { createdAt: 'desc' }, take: 50 }),
      db.salesCommission.findMany({ orderBy: { createdAt: 'desc' }, take: 50 }),
      db.enterpriseContract.findMany({ orderBy: { createdAt: 'desc' }, take: 50 }),
    ]);

    return NextResponse.json({
      leads,
      commissions,
      contracts,
      stats: {
        pipelineValue: leads.reduce((sum: number, l: any) => sum + l.estimatedValue, 0),
        weightedValue: leads.reduce((sum: number, l: any) => sum + (l.estimatedValue * l.probability / 100), 0),
        winRate: leads.length > 0
          ? (leads.filter((l: any) => l.stage === 'closed_won').length / leads.length * 100)
          : 0,
        totalCommissions: commissions.reduce((sum: number, c: any) => sum + c.amount, 0),
      },
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch sales pipeline data' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { type, data } = body;

    if (type === 'lead') {
      const lead = await db.salesLead.create({ data });
      return NextResponse.json(lead, { status: 201 });
    }
    if (type === 'commission') {
      const commission = await db.salesCommission.create({ data });
      return NextResponse.json(commission, { status: 201 });
    }
    if (type === 'contract') {
      const contract = await db.enterpriseContract.create({ data });
      return NextResponse.json(contract, { status: 201 });
    }

    return NextResponse.json({ error: 'Invalid type' }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create sales resource' }, { status: 500 });
  }
}
