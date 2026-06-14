import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const results = await db.securityAuditResult.findMany({ orderBy: { createdAt: 'desc' } });

    return NextResponse.json({
      results,
      stats: {
        total: results.length,
        passed: results.filter((r: any) => r.status === 'passed').length,
        failed: results.filter((r: any) => r.status === 'failed').length,
        critical: results.filter((r: any) => r.severity === 'critical').length,
        certificationReady: results.filter((r: any) => r.status === 'failed').length === 0,
      },
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch security audit data' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const result = await db.securityAuditResult.create({ data: body });
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create security audit result' }, { status: 500 });
  }
}
