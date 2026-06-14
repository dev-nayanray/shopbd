import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const [cohorts, funnelSteps, featureUsage] = await Promise.all([
      db.cohortAnalysis.findMany({ orderBy: [{ cohortMonth: 'asc' }, { period: 'asc' }] }),
      db.activationFunnelStep.findMany({ orderBy: { stepOrder: 'asc' } }),
      db.featureUsage.findMany({ orderBy: { date: 'desc' }, take: 100 }),
    ]);

    return NextResponse.json({
      cohorts,
      funnelSteps,
      featureUsage,
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch growth analytics' }, { status: 500 });
  }
}
