import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  const healthStatus: Record<string, unknown> = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    services: {},
  };

  let overallHealthy = true;

  // Check database
  try {
    const start = Date.now();
    await db.$queryRaw`SELECT 1`;
    const responseTime = Date.now() - start;
    healthStatus.services = {
      ...healthStatus.services as object,
      database: {
        status: 'healthy',
        responseTime: `${responseTime}ms`,
      },
    };

    await db.healthCheck.create({
      data: {
        service: 'database',
        status: 'healthy',
        responseTime,
        checkedAt: new Date(),
      },
    });
  } catch (error) {
    overallHealthy = false;
    healthStatus.services = {
      ...healthStatus.services as object,
      database: {
        status: 'down',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
    };

    try {
      await db.healthCheck.create({
        data: {
          service: 'database',
          status: 'down',
          details: JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
          checkedAt: new Date(),
        },
      });
    } catch {}
  }

  // Check recent error rate
  try {
    const oneHourAgo = new Date(Date.now() - 3600000);
    const recentErrors = await db.errorLog.count({
      where: { severity: 'critical', createdAt: { gte: oneHourAgo } },
    });

    healthStatus.services = {
      ...healthStatus.services as object,
      errorMonitor: {
        status: recentErrors > 10 ? 'degraded' : 'healthy',
        criticalErrorsLastHour: recentErrors,
      },
    };

    if (recentErrors > 10) overallHealthy = false;
  } catch {
    healthStatus.services = {
      ...healthStatus.services as object,
      errorMonitor: { status: 'unknown' },
    };
  }

  // Check recent performance
  try {
    const oneHourAgo = new Date(Date.now() - 3600000);
    const recentMetrics = await db.performanceMetric.findMany({
      where: { timestamp: { gte: oneHourAgo } },
      select: { duration: true, statusCode: true },
    });

    const avgDuration = recentMetrics.length > 0
      ? recentMetrics.reduce((sum, m) => sum + m.duration, 0) / recentMetrics.length
      : 0;
    const errorRate = recentMetrics.length > 0
      ? (recentMetrics.filter(m => m.statusCode >= 400).length / recentMetrics.length) * 100
      : 0;

    healthStatus.services = {
      ...healthStatus.services as object,
      api: {
        status: avgDuration > 2000 || errorRate > 5 ? 'degraded' : 'healthy',
        avgResponseTime: `${Math.round(avgDuration)}ms`,
        errorRate: `${Math.round(errorRate * 100) / 100}%`,
        requestsLastHour: recentMetrics.length,
      },
    };

    if (avgDuration > 5000 || errorRate > 10) overallHealthy = false;
  } catch {
    healthStatus.services = {
      ...healthStatus.services as object,
      api: { status: 'unknown' },
    };
  }

  // System info
  healthStatus.system = {
    uptime: process.uptime(),
    memoryUsage: `${Math.round(process.memoryUsage().heapUsed / 1024 / 1024)}MB / ${Math.round(process.memoryUsage().heapTotal / 1024 / 1024)}MB`,
    nodeVersion: process.version,
  };

  healthStatus.status = overallHealthy ? 'healthy' : 'degraded';

  return NextResponse.json(
    { success: true, data: healthStatus },
    { status: overallHealthy ? 200 : 503 }
  );
}
