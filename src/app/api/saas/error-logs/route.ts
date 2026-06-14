import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

function parseJsonField(value: string | null | undefined, fallback: any = null) {
  if (!value) return fallback;
  try { return JSON.parse(value); } catch { return fallback; }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const tenantId = searchParams.get('tenantId');
    const severity = searchParams.get('severity');
    const source = searchParams.get('source');
    const resolved = searchParams.get('resolved');
    const search = searchParams.get('search');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: Record<string, unknown> = {};
    if (tenantId) where.tenantId = tenantId;
    if (severity) where.severity = severity;
    if (source) where.source = source;
    if (resolved === 'true') where.resolvedAt = { not: null };
    else if (resolved === 'false') where.resolvedAt = null;
    if (search) {
      where.OR = [
        { message: { contains: search } },
        { stack: { contains: search } },
      ];
    }

    const skip = (page - 1) * limit;
    const [errors, total] = await Promise.all([
      db.errorLog.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      db.errorLog.count({ where }),
    ]);

    const enriched = errors.map(e => ({
      ...e,
      context: parseJsonField(e.context, {}),
    }));

    // Summary stats
    const [criticalCount, errorCount, warningCount, unresolvedCount] = await Promise.all([
      db.errorLog.count({ where: { ...where, severity: 'critical', resolvedAt: null } }),
      db.errorLog.count({ where: { ...where, severity: 'error', resolvedAt: null } }),
      db.errorLog.count({ where: { ...where, severity: 'warning', resolvedAt: null } }),
      db.errorLog.count({ where: { ...where, resolvedAt: null } }),
    ]);

    return NextResponse.json({
      success: true,
      data: enriched,
      summary: { critical: criticalCount, error: errorCount, warning: warningCount, unresolved: unresolvedCount },
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Error listing error logs:', error);
    return NextResponse.json({ success: false, error: 'Failed to list error logs' }, { status: 500 });
  }
}
