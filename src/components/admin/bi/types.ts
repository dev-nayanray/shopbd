export interface BiDashboard {
  id: string;
  name: string;
  description: string | null;
  type: string;
  layout: string;
  isDefault: boolean;
  ownerId: string | null;
  visibility: string;
  createdAt: string;
  updatedAt: string;
  widgets?: BiWidget[];
  _count?: { widgets: number };
}

export interface BiWidget {
  id: string;
  dashboardId: string;
  type: string;
  title: string;
  config: string;
  position: string;
  refreshInterval: number;
  createdAt: string;
  updatedAt: string;
}

export interface KpiDefinition {
  id: string;
  name: string;
  category: string;
  formula: string;
  target: number | null;
  unit: string | null;
  frequency: string;
  createdAt: string;
  updatedAt: string;
  snapshots?: KpiSnapshot[];
}

export interface KpiSnapshot {
  id: string;
  kpiId: string;
  period: string;
  value: number;
  target: number | null;
  previousValue: number | null;
  createdAt: string;
}

export interface EtlPipeline {
  id: string;
  name: string;
  source: string;
  transform: string;
  destination: string;
  schedule: string | null;
  status: string;
  lastRunAt: string | null;
  lastRunStatus: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BiReport {
  id: string;
  name: string;
  type: string;
  schedule: string | null;
  lastGenerated: string | null;
  format: string;
  status: string;
}

export type BiSection =
  | 'bi'
  | 'bi-dashboards'
  | 'bi-kpis'
  | 'bi-pipelines'
  | 'bi-reports';
