export interface EventStreamItem {
  id: string;
  eventType: string;
  entityId: string | null;
  userId: string | null;
  source: string | null;
  payload: string;
  timestamp: string;
  createdAt: string;
}

export interface WarehouseQuery {
  id: string;
  name: string;
  description: string | null;
  sql: string;
  schedule: string | null;
  lastRunAt: string | null;
  status: string;
  createdAt: string;
}

export interface CustomerProfile {
  id: string;
  userId: string | null;
  anonymousId: string | null;
  traits: string;
  totalEvents: number;
  ltv: number;
  lastActive: string | null;
  segments: string;
  createdAt: string;
}

export interface EtlPipeline {
  id: string;
  name: string;
  source: string;
  destination: string;
  schedule: string;
  status: string;
  throughput: string;
  lastRun: string;
  errors: number;
}

export const EVENT_TYPE_COLORS: Record<string, string> = {
  page_view: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  add_to_cart: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  purchase: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
  search: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
  signup: 'bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-300',
};

export const PIPELINE_STATUS_COLORS: Record<string, string> = {
  running: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
  scheduled: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  error: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
  paused: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300',
};
