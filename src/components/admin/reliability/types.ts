export interface DRStrategy {
  id: string;
  name: string;
  rpo: string;
  rto: string;
  strategy: 'backup' | 'replication' | 'active-active' | 'active-passive';
  backupFrequency: string;
  retention: string;
  lastBackup: string;
  lastTest: string;
  status: 'healthy' | 'warning' | 'critical';
}

export interface CircuitBreaker {
  id: string;
  service: string;
  state: 'closed' | 'open' | 'half-open';
  failureCount: number;
  threshold: number;
  timeout: string;
  lastStateChange: string;
  uptime: string;
}

export interface FailoverConfig {
  id: string;
  name: string;
  primary: string;
  secondary: string;
  healthCheckInterval: string;
  autoFailover: boolean;
  status: 'healthy' | 'failover-active' | 'degraded';
  lastFailover: string | null;
}

export const CB_STATE_COLORS: Record<string, string> = {
  closed: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
  open: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
  'half-open': 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
};

export const DR_STATUS_COLORS: Record<string, string> = {
  healthy: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
  warning: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  critical: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
};

export const FAILOVER_STATUS_COLORS: Record<string, string> = {
  healthy: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
  'failover-active': 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  degraded: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
};
