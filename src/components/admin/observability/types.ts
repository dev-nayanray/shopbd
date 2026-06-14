export interface ErrorLogItem {
  id: string;
  message: string;
  severity: string;
  source: string | null;
  stack: string | null;
  occurrences: number;
  resolvedAt: string | null;
  context: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PerformanceMetricItem {
  id: string;
  endpoint: string;
  method: string;
  statusCode: number;
  duration: number;
  memoryUsage: number | null;
  cpuUsage: number | null;
  timestamp: string;
}

export interface HealthCheckItem {
  id: string;
  service: string;
  status: string;
  responseTime: number | null;
  details: string | null;
  checkedAt: string;
}
