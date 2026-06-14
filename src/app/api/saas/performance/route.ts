import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const tenantId = searchParams.get('tenantId');
    const endpoint = searchParams.get('endpoint');
    const method = searchParams.get('method');
    const statusCode = searchParams.get('statusCode');
    const hours = parseInt(searchParams.get('hours') || '24');

    const cutoffDate = new Date(Date.now() - hours * 3600000);

    const where: Record<string, unknown> = {
      timestamp: { gte: cutoffDate },
    };
    if (tenantId) where.tenantId = tenantId;
    if (endpoint) where.endpoint = { contains: endpoint };
    if (method) where.method = method;
    if (statusCode) where.statusCode = parseInt(statusCode);

    // Aggregate performance data
    const [metrics, totalRequests, avgDuration, slowRequests, errorRequests] = await Promise.all([
      db.performanceMetric.findMany({
        where,
        orderBy: { timestamp: 'desc' },
        take: 100,
      }),
      db.performanceMetric.count({ where }),
      db.performanceMetric.aggregate({ _avg: { duration: true }, where }),
      db.performanceMetric.count({ where: { ...where, duration: { gt: 1000 } } }),
      db.performanceMetric.count({ where: { ...where, statusCode: { gte: 400 } } }),
    ]);

    // Response time distribution
    const responseTimeDistribution = {
      under100ms: await db.performanceMetric.count({ where: { ...where, duration: { lt: 100 } } }),
      '100to500ms': await db.performanceMetric.count({ where: { ...where, duration: { gte: 100, lt: 500 } } }),
      '500to1000ms': await db.performanceMetric.count({ where: { ...where, duration: { gte: 500, lt: 1000 } } }),
      '1000to5000ms': await db.performanceMetric.count({ where: { ...where, duration: { gte: 1000, lt: 5000 } } }),
      over5000ms: await db.performanceMetric.count({ where: { ...where, duration: { gte: 5000 } } }),
    };

    // Top slow endpoints
    const endpointStats = await db.performanceMetric.groupBy({
      by: ['endpoint', 'method'],
      where,
      _avg: { duration: true },
      _count: true,
      orderBy: { _avg: { duration: 'desc' } },
      take: 10,
    });

    return NextResponse.json({
      success: true,
      data: {
        summary: {
          totalRequests,
          avgResponseTime: Math.round(avgDuration._avg.duration || 0),
          slowRequests,
          errorRequests,
          errorRate: totalRequests > 0 ? (errorRequests / totalRequests) * 100 : 0,
          p95ResponseTime: metrics.length > 0
            ? metrics.sort((a, b) => a.duration - b.duration)[Math.floor(metrics.length * 0.95)]?.duration || 0
            : 0,
        },
        responseTimeDistribution,
        topSlowEndpoints: endpointStats.map(s => ({
          endpoint: s.endpoint,
          method: s.method,
          avgDuration: Math.round(s._avg.duration || 0),
          requestCount: s._count,
        })),
        recentMetrics: metrics.slice(0, 20),
      },
    });
  } catch (error) {
    console.error('Error fetching performance metrics:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch performance metrics' }, { status: 500 });
  }
}
