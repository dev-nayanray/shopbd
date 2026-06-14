// ============ HEALTH CHECK API ROUTE ============
// Comprehensive health check endpoint for CommerceOS platform
// Returns system status, service health, and runtime metrics

import { NextResponse } from 'next/server';
import { cache } from '@/lib/cache';
import { db } from '@/lib/db';
import { eventBus } from '@/lib/event-bus';
import { observability } from '@/lib/observability';

// ============ TYPES ============

interface ServiceHealth {
  status: 'healthy' | 'degraded' | 'unhealthy';
  latencyMs?: number;
  error?: string;
  [key: string]: unknown;
}

interface HealthCheckResponse {
  status: 'healthy' | 'degraded' | 'unhealthy';
  timestamp: string;
  version: string;
  uptime: number;
  services: {
    database: ServiceHealth;
    cache: ServiceHealth & { hitRate: number; keys: number };
    eventBus: ServiceHealth & { published: number; failed: number; deadLetterCount: number };
    observability: ServiceHealth & { activeTraces: number; unresolvedErrors: number };
  };
  metrics: {
    memoryUsage: NodeJS.MemoryUsage;
    cpuUsage: number;
  };
}

// ============ HEALTH CHECKS ============

async function checkDatabase(): Promise<ServiceHealth & { latencyMs: number }> {
  const start = Date.now();
  try {
    // Simple query to verify database connectivity
    await db.$queryRaw`SELECT 1`;
    const latencyMs = Date.now() - start;

    return {
      status: latencyMs < 100 ? 'healthy' : latencyMs < 500 ? 'degraded' : 'unhealthy',
      latencyMs,
    };
  } catch (err) {
    return {
      status: 'unhealthy',
      latencyMs: Date.now() - start,
      error: err instanceof Error ? err.message : 'Database connection failed',
    };
  }
}

function checkCache(): ServiceHealth & { hitRate: number; keys: number } {
  try {
    const stats = cache.getStats();
    const status: 'healthy' | 'degraded' | 'unhealthy' =
      stats.hitRate >= 0.7 ? 'healthy' :
      stats.hitRate >= 0.4 ? 'degraded' :
      'unhealthy';

    return {
      status,
      hitRate: stats.hitRate,
      keys: stats.keys,
    };
  } catch (err) {
    return {
      status: 'unhealthy',
      hitRate: 0,
      keys: 0,
      error: err instanceof Error ? err.message : 'Cache health check failed',
    };
  }
}

function checkEventBus(): ServiceHealth & { published: number; failed: number; deadLetterCount: number } {
  try {
    const metrics = eventBus.getMetrics();
    const hasDeadLetters = metrics.deadLetterCount > 0;
    const highFailureRate = metrics.totalPublished > 0 &&
      (metrics.totalFailed / metrics.totalPublished) > 0.1;

    const status: 'healthy' | 'degraded' | 'unhealthy' =
      !hasDeadLetters && !highFailureRate ? 'healthy' :
      hasDeadLetters && !highFailureRate ? 'degraded' :
      'unhealthy';

    return {
      status,
      published: metrics.totalPublished,
      failed: metrics.totalFailed,
      deadLetterCount: metrics.deadLetterCount,
    };
  } catch (err) {
    return {
      status: 'unhealthy',
      published: 0,
      failed: 0,
      deadLetterCount: 0,
      error: err instanceof Error ? err.message : 'Event bus health check failed',
    };
  }
}

function checkObservability(): ServiceHealth & { activeTraces: number; unresolvedErrors: number } {
  try {
    const health = observability.getHealthStatus();
    return {
      status: health.status,
      activeTraces: health.activeTraces,
      unresolvedErrors: health.unresolvedErrors,
    };
  } catch (err) {
    return {
      status: 'unhealthy',
      activeTraces: 0,
      unresolvedErrors: 0,
      error: err instanceof Error ? err.message : 'Observability health check failed',
    };
  }
}

// ============ CPU USAGE ESTIMATION ============

let lastCpuUsage = process.cpuUsage();
let lastCpuTime = Date.now();

function getCpuUsage(): number {
  const currentCpuUsage = process.cpuUsage();
  const now = Date.now();
  const elapsedMs = now - lastCpuTime;

  if (elapsedMs === 0) return 0;

  // Calculate CPU usage as percentage
  const userDiff = currentCpuUsage.user - lastCpuUsage.user;
  const systemDiff = currentCpuUsage.system - lastCpuUsage.system;
  const totalCpuMicros = userDiff + systemDiff;
  const totalCpuMs = totalCpuMicros / 1000;

  // CPU usage = total CPU time / elapsed wall time (single core)
  const cpuPercent = Math.min(1, totalCpuMs / elapsedMs);

  // Update for next calculation
  lastCpuUsage = currentCpuUsage;
  lastCpuTime = now;

  return Math.round(cpuPercent * 100) / 100;
}

// ============ DETERMINE OVERALL STATUS ============

function determineOverallStatus(
  services: HealthCheckResponse['services']
): 'healthy' | 'degraded' | 'unhealthy' {
  const statuses = Object.values(services).map((s) => s.status);

  if (statuses.some((s) => s === 'unhealthy')) return 'unhealthy';
  if (statuses.some((s) => s === 'degraded')) return 'degraded';
  return 'healthy';
}

// ============ GET HANDLER ============

export async function GET() {
  // Run all health checks
  const [databaseHealth] = await Promise.all([
    checkDatabase(),
  ]);

  const cacheHealth = checkCache();
  const eventBusHealth = checkEventBus();
  const observabilityHealth = checkObservability();

  const services: HealthCheckResponse['services'] = {
    database: databaseHealth,
    cache: cacheHealth,
    eventBus: eventBusHealth,
    observability: observabilityHealth,
  };

  const overallStatus = determineOverallStatus(services);

  const response: HealthCheckResponse = {
    status: overallStatus,
    timestamp: new Date().toISOString(),
    version: '5.0.0',
    uptime: process.uptime(),
    services,
    metrics: {
      memoryUsage: process.memoryUsage(),
      cpuUsage: getCpuUsage(),
    },
  };

  const statusCode = overallStatus === 'healthy' ? 200 : 503;

  return NextResponse.json(response, { status: statusCode });
}
