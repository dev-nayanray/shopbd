import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const riskScores = await db.userRiskScore.findMany({
      orderBy: { score: 'desc' },
      take: 100,
    });

    return NextResponse.json(riskScores);
  } catch (error) {
    console.error('[SECURITY_RISK_SCORES_GET]', error);
    return NextResponse.json({ error: 'Failed to fetch risk scores' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId, score, factors } = body;

    if (!userId) {
      return NextResponse.json({ error: 'userId is required' }, { status: 400 });
    }

    const existing = await db.userRiskScore.findFirst({
      where: { userId },
    });

    if (existing) {
      const updated = await db.userRiskScore.update({
        where: { id: existing.id },
        data: {
          score: score ?? existing.score,
          factors: factors ?? existing.factors,
          lastEvaluated: new Date(),
        },
      });
      return NextResponse.json(updated);
    }

    const riskScore = await db.userRiskScore.create({
      data: {
        userId,
        score: score || 0,
        factors,
      },
    });

    return NextResponse.json(riskScore, { status: 201 });
  } catch (error) {
    console.error('[SECURITY_RISK_SCORES_POST]', error);
    return NextResponse.json({ error: 'Failed to evaluate risk score' }, { status: 500 });
  }
}
