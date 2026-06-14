// ============ OBSERVABILITY STACK - COMMERCEOS ============
// OpenTelemetry-compatible tracing, structured logging, metrics, error tracking

// ============ TRACE TYPES ============

interface Span {
  traceId: string;
  spanId: string;
  parentSpanId?: string;
  operationName: string;
  service: string;
  startTime: number;
  endTime?: number;
  durationMs?: number;
  status: 'ok' | 'error' | 'timeout';
  tags: Record<string, string | number | boolean>;
  logs: Array<{ timestamp: number; level: string; message: string; data?: Record<string, unknown> }>;
}

interface TraceContext {
  traceId: string;
  spanId: string;
}

// ============ LOG TYPES ============

type LogLevel = 'debug' | 'info' | 'warn' | 'error' | 'fatal';

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  service: string;
  message: string;
  traceId?: string;
  spanId?: string;
  tenantId?: string;
  userId?: string;
  data?: Record<string, unknown>;
  error?: {
    name: string;
    message: string;
    stack?: string;
  };
}

// ============ METRIC TYPES ============

type MetricType = 'counter' | 'gauge' | 'histogram' | 'summary';

interface Metric {
  name: string;
  type: MetricType;
  description: string;
  unit?: string;
  labels: Record<string, string>;
  value: number;
  timestamp: number;
}

interface MetricSeries {
  name: string;
  type: MetricType;
  description: string;
  unit?: string;
  entries: Array<{
    labels: Record<string, string>;
    value: number;
    timestamp: number;
  }>;
}

// ============ ERROR TRACKING ============

interface TrackedError {
  id: string;
  fingerprint: string;
  message: string;
  stack?: string;
  service: string;
  level: LogLevel;
  count: number;
  firstSeen: number;
  lastSeen: number;
  tags: Record<string, string>;
  traceId?: string;
  resolved: boolean;
}

// ============ TRACER IMPLEMENTATION ============

class Tracer {
  private activeSpans: Map<string, Span> = new Map();
  private completedSpans: Span[] = [];
  private maxCompletedSpans = 5000;

  startSpan(
    operationName: string,
    service: string,
    options: {
      parentContext?: TraceContext;
      tags?: Record<string, string | number | boolean>;
    } = {}
  ): { span: Span; context: TraceContext } {
    const traceId = options.parentContext?.traceId || this.generateId(32);
    const spanId = this.generateId(16);

    const span: Span = {
      traceId,
      spanId,
      parentSpanId: options.parentContext?.spanId,
      operationName,
      service,
      startTime: Date.now(),
      status: 'ok',
      tags: options.tags || {},
      logs: [],
    };

    this.activeSpans.set(spanId, span);

    return { span, context: { traceId, spanId } };
  }

  endSpan(spanId: string, status: 'ok' | 'error' | 'timeout' = 'ok'): void {
    const span = this.activeSpans.get(spanId);
    if (!span) return;

    span.endTime = Date.now();
    span.durationMs = span.endTime - span.startTime;
    span.status = status;

    this.activeSpans.delete(spanId);
    this.completedSpans.push(span);

    if (this.completedSpans.length > this.maxCompletedSpans) {
      this.completedSpans = this.completedSpans.slice(-this.maxCompletedSpans);
    }
  }

  addSpanLog(spanId: string, level: string, message: string, data?: Record<string, unknown>): void {
    const span = this.activeSpans.get(spanId);
    if (!span) return;
    span.logs.push({ timestamp: Date.now(), level, message, data });
  }

  addSpanTag(spanId: string, key: string, value: string | number | boolean): void {
    const span = this.activeSpans.get(spanId);
    if (!span) return;
    span.tags[key] = value;
  }

  getTrace(traceId: string): Span[] {
    return this.completedSpans.filter((s) => s.traceId === traceId);
  }

  getActiveSpans(): Span[] {
    return Array.from(this.activeSpans.values());
  }

  getRecentSpans(limit = 100): Span[] {
    return this.completedSpans.slice(-limit);
  }

  getSlowSpans(thresholdMs = 1000, limit = 50): Span[] {
    return this.completedSpans
      .filter((s) => (s.durationMs || 0) > thresholdMs)
      .sort((a, b) => (b.durationMs || 0) - (a.durationMs || 0))
      .slice(0, limit);
  }

  private generateId(length: number): string {
    const chars = '0123456789abcdef';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars[Math.floor(Math.random() * chars.length)];
    }
    return result;
  }
}

// ============ STRUCTURED LOGGER ============

class Logger {
  private serviceName: string;
  private defaultContext: Record<string, unknown> = {};
  private logBuffer: LogEntry[] = [];
  private maxBufferSize = 10000;
  private listeners: Array<(entry: LogEntry) => void> = [];

  constructor(serviceName: string, defaultContext?: Record<string, unknown>) {
    this.serviceName = serviceName;
    if (defaultContext) {
      this.defaultContext = defaultContext;
    }
  }

  private log(level: LogLevel, message: string, data?: Record<string, unknown>, error?: Error): void {
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      service: this.serviceName,
      message,
      ...this.defaultContext,
      ...(data || {}),
      ...(error
        ? { error: { name: error.name, message: error.message, stack: error.stack } }
        : {}),
    };

    this.logBuffer.push(entry);
    if (this.logBuffer.length > this.maxBufferSize) {
      this.logBuffer = this.logBuffer.slice(-this.maxBufferSize);
    }

    // Notify listeners
    for (const listener of this.listeners) {
      try {
        listener(entry);
      } catch {
        // Ignore listener errors
      }
    }

    // Console output in dev
    if (process.env.NODE_ENV !== 'production') {
      const prefix = `[${entry.timestamp}] [${level.toUpperCase()}] [${this.serviceName}]`;
      if (level === 'error' || level === 'fatal') {
        console.error(prefix, message, data || '', error || '');
      } else if (level === 'warn') {
        console.warn(prefix, message, data || '');
      } else {
        // eslint-disable-next-line no-console
        console.log(prefix, message, data || '');
      }
    }
  }

  debug(message: string, data?: Record<string, unknown>): void {
    this.log('debug', message, data);
  }

  info(message: string, data?: Record<string, unknown>): void {
    this.log('info', message, data);
  }

  warn(message: string, data?: Record<string, unknown>): void {
    this.log('warn', message, data);
  }

  error(message: string, error?: Error, data?: Record<string, unknown>): void {
    this.log('error', message, data, error);
  }

  fatal(message: string, error?: Error, data?: Record<string, unknown>): void {
    this.log('fatal', message, data, error);
  }

  withContext(context: Record<string, unknown>): Logger {
    const newLogger = new Logger(this.serviceName, { ...this.defaultContext, ...context });
    newLogger.logBuffer = this.logBuffer;
    newLogger.listeners = this.listeners;
    return newLogger;
  }

  onLog(listener: (entry: LogEntry) => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  getLogs(options?: {
    level?: LogLevel;
    service?: string;
    traceId?: string;
    limit?: number;
    since?: number;
  }): LogEntry[] {
    let logs = [...this.logBuffer];

    if (options?.level) {
      const levelOrder: LogLevel[] = ['debug', 'info', 'warn', 'error', 'fatal'];
      const minIndex = levelOrder.indexOf(options.level);
      logs = logs.filter((l) => levelOrder.indexOf(l.level) >= minIndex);
    }
    if (options?.service) {
      logs = logs.filter((l) => l.service === options.service);
    }
    if (options?.traceId) {
      logs = logs.filter((l) => l.traceId === options.traceId);
    }
    if (options?.since) {
      logs = logs.filter((l) => new Date(l.timestamp).getTime() >= options.since!);
    }

    const limit = options?.limit ?? 100;
    return logs.slice(-limit);
  }
}

// ============ METRICS COLLECTOR ============

class MetricsCollector {
  private series: Map<string, MetricSeries> = new Map();
  private maxEntriesPerSeries = 10000;

  counter(name: string, description: string, labels: Record<string, string> = {}, value = 1): void {
    this.record(name, 'counter', description, labels, value);
  }

  gauge(name: string, description: string, labels: Record<string, string>, value: number): void {
    this.record(name, 'gauge', description, labels, value);
  }

  histogram(name: string, description: string, labels: Record<string, string>, value: number): void {
    this.record(name, 'histogram', description, labels, value);
  }

  timing(name: string, description: string, labels: Record<string, string>, durationMs: number): void {
    this.record(name, 'summary', description, { ...labels, unit: 'ms' }, durationMs);
  }

  private record(
    name: string,
    type: MetricType,
    description: string,
    labels: Record<string, string>,
    value: number
  ): void {
    const key = `${name}:${Object.entries(labels).sort().map(([k, v]) => `${k}=${v}`).join(',')}`;

    if (!this.series.has(key)) {
      this.series.set(key, { name, type, description, entries: [] });
    }

    const series = this.series.get(key)!;
    series.entries.push({ labels, value, timestamp: Date.now() });

    if (series.entries.length > this.maxEntriesPerSeries) {
      series.entries = series.entries.slice(-this.maxEntriesPerSeries);
    }
  }

  getSeries(name?: string): MetricSeries[] {
    const all = Array.from(this.series.values());
    if (name) return all.filter((s) => s.name === name);
    return all;
  }

  getMetric(name: string, labels: Record<string, string> = {}): Metric | null {
    const key = `${name}:${Object.entries(labels).sort().map(([k, v]) => `${k}=${v}`).join(',')}`;
    const series = this.series.get(key);
    if (!series || series.entries.length === 0) return null;

    const latest = series.entries[series.entries.length - 1];
    return {
      name: series.name,
      type: series.type,
      description: series.description,
      labels: latest.labels,
      value: latest.value,
      timestamp: latest.timestamp,
    };
  }

  getAggregatedMetrics(name: string, labels: Record<string, string> = {}): {
    count: number;
    sum: number;
    avg: number;
    min: number;
    max: number;
    p50: number;
    p95: number;
    p99: number;
  } | null {
    const key = `${name}:${Object.entries(labels).sort().map(([k, v]) => `${k}=${v}`).join(',')}`;
    const series = this.series.get(key);
    if (!series || series.entries.length === 0) return null;

    const values = series.entries.map((e) => e.value).sort((a, b) => a - b);
    const sum = values.reduce((a, b) => a + b, 0);

    return {
      count: values.length,
      sum,
      avg: sum / values.length,
      min: values[0],
      max: values[values.length - 1],
      p50: values[Math.floor(values.length * 0.5)],
      p95: values[Math.floor(values.length * 0.95)],
      p99: values[Math.floor(values.length * 0.99)],
    };
  }

  clear(name?: string): void {
    if (name) {
      for (const key of this.series.keys()) {
        if (key.startsWith(name + ':')) {
          this.series.delete(key);
        }
      }
    } else {
      this.series.clear();
    }
  }
}

// ============ ERROR TRACKER ============

class ErrorTracker {
  private errors: Map<string, TrackedError> = new Map();
  private maxErrors = 1000;

  capture(error: Error, options: {
    service: string;
    level?: LogLevel;
    tags?: Record<string, string>;
    traceId?: string;
  }): string {
    const fingerprint = this.fingerprint(error, options.service);
    const existing = this.errors.get(fingerprint);

    if (existing) {
      existing.count++;
      existing.lastSeen = Date.now();
      if (options.tags) {
        Object.assign(existing.tags, options.tags);
      }
      return existing.id;
    }

    const trackedError: TrackedError = {
      id: `err-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      fingerprint,
      message: error.message,
      stack: error.stack,
      service: options.service,
      level: options.level || 'error',
      count: 1,
      firstSeen: Date.now(),
      lastSeen: Date.now(),
      tags: options.tags || {},
      traceId: options.traceId,
      resolved: false,
    };

    this.errors.set(fingerprint, trackedError);

    if (this.errors.size > this.maxErrors) {
      // Remove oldest
      const oldest = Array.from(this.errors.entries())
        .sort(([, a], [, b]) => a.lastSeen - b.lastSeen)[0];
      if (oldest) {
        this.errors.delete(oldest[0]);
      }
    }

    return trackedError.id;
  }

  resolve(fingerprint: string): void {
    const error = this.errors.get(fingerprint);
    if (error) {
      error.resolved = true;
    }
  }

  getErrors(options?: {
    service?: string;
    level?: LogLevel;
    resolved?: boolean;
    limit?: number;
  }): TrackedError[] {
    let errors = Array.from(this.errors.values());

    if (options?.service) {
      errors = errors.filter((e) => e.service === options.service);
    }
    if (options?.level) {
      errors = errors.filter((e) => e.level === options.level);
    }
    if (options?.resolved !== undefined) {
      errors = errors.filter((e) => e.resolved === options.resolved);
    }

    errors.sort((a, b) => b.lastSeen - a.lastSeen);

    return errors.slice(0, options?.limit ?? 100);
  }

  getError(idOrFingerprint: string): TrackedError | undefined {
    return this.errors.get(idOrFingerprint) ||
      Array.from(this.errors.values()).find((e) => e.id === idOrFingerprint);
  }

  private fingerprint(error: Error, service: string): string {
    // Create a stable fingerprint based on error type, message, and service
    const messageRoot = error.message.slice(0, 100);
    const stackLine = error.stack?.split('\n')[1]?.trim() || '';
    return `${service}:${error.name}:${messageRoot}:${stackLine}`;
  }
}

// ============ OBSERVABILITY SINGLETON ============

class Observability {
  readonly tracer: Tracer;
  readonly metrics: MetricsCollector;
  readonly errorTracker: ErrorTracker;
  private loggers: Map<string, Logger> = new Map();

  constructor() {
    this.tracer = new Tracer();
    this.metrics = new MetricsCollector();
    this.errorTracker = new ErrorTracker();
  }

  createLogger(serviceName: string, context?: Record<string, unknown>): Logger {
    const logger = new Logger(serviceName, context);
    this.loggers.set(serviceName, logger);
    return logger;
  }

  getLogger(serviceName: string): Logger | undefined {
    return this.loggers.get(serviceName);
  }

  // Convenience: trace an async operation
  async trace<T>(
    operationName: string,
    service: string,
    fn: (context: TraceContext) => Promise<T>,
    options?: {
      parentContext?: TraceContext;
      tags?: Record<string, string | number | boolean>;
    }
  ): Promise<T> {
    const { span, context } = this.tracer.startSpan(operationName, service, options);
    try {
      const result = await fn(context);
      this.tracer.endSpan(span.spanId, 'ok');
      this.metrics.counter('trace.completed', 'Completed traces', { service, operation: operationName });
      return result;
    } catch (error) {
      this.tracer.endSpan(span.spanId, 'error');
      this.metrics.counter('trace.failed', 'Failed traces', { service, operation: operationName });
      if (error instanceof Error) {
        this.errorTracker.capture(error, { service, traceId: context.traceId });
      }
      throw error;
    }
  }

  // Convenience: measure API response time
  measureApiResponse(method: string, path: string, statusCode: number, durationMs: number): void {
    this.metrics.timing('api.response_time', 'API response time', {
      method,
      path: path.slice(0, 50),
      status: String(statusCode),
    }, durationMs);

    this.metrics.counter('api.requests', 'API request count', {
      method,
      path: path.slice(0, 50),
      status: String(statusCode),
    });
  }

  // Get all system health data
  getHealthStatus(): {
    status: 'healthy' | 'degraded' | 'unhealthy';
    uptime: number;
    activeTraces: number;
    unresolvedErrors: number;
    recentSlowSpans: number;
    metrics: {
      totalSeries: number;
      totalErrors: number;
    };
  } {
    const unresolvedErrors = this.errorTracker.getErrors({ resolved: false }).length;
    const slowSpans = this.tracer.getSlowSpans(1000).length;
    const activeTraces = this.tracer.getActiveSpans().length;

    let status: 'healthy' | 'degraded' | 'unhealthy' = 'healthy';
    if (unresolvedErrors > 10 || slowSpans > 5) status = 'degraded';
    if (unresolvedErrors > 50 || slowSpans > 20) status = 'unhealthy';

    return {
      status,
      uptime: process.uptime(),
      activeTraces,
      unresolvedErrors,
      recentSlowSpans: slowSpans,
      metrics: {
        totalSeries: this.metrics.getSeries().length,
        totalErrors: unresolvedErrors,
      },
    };
  }
}

// ============ SINGLETON EXPORTS ============

export const observability = new Observability();
export const tracer = observability.tracer;
export const metrics = observability.metrics;
export const errorTracker = observability.errorTracker;

export function createLogger(serviceName: string, context?: Record<string, unknown>): Logger {
  return observability.createLogger(serviceName, context);
}

export type { LogEntry, LogLevel, TrackedError, Span, TraceContext, Metric, MetricSeries };
