export interface RevenueData {
  current: {
    total: number;
    data: { date: string; revenue: number; orders: number; expenses: number }[];
  };
  previous: { total: number };
  breakdown: { source: string; revenue: number; percentage: number }[];
  mrr: number;
  arr: number;
  forecast: { date: string; revenue: number; lower: number; upper: number }[];
  channelBreakdown: { channel: string; revenue: number; percentage: number }[];
  categoryBreakdown: { category: string; revenue: number; percentage: number }[];
  regionBreakdown: { region: string; revenue: number; percentage: number }[];
}

export interface CohortData {
  cohorts: {
    cohort: string;
    size: number;
    retention: number[];
    revenue: number;
    activeUsers: number;
  }[];
}

export interface FunnelData {
  steps: { name: string; count: number; rate: number; dropOff: number }[];
  comparison: { period: string; conversionRate: number }[];
  suggestions: { step: string; suggestion: string; impact: string }[];
}

export interface ClvData {
  average: number;
  distribution: { range: string; count: number; percentage: number }[];
  topCustomers: { name: string; clv: number; orders: number; segment: string }[];
  segments: { segment: string; avgClv: number; count: number }[];
  prediction: { month: string; predicted: number; lower: number; upper: number }[];
}

export interface RetentionData {
  overallRate: number;
  churnRate: number;
  periods: { period: string; rate: number; activeUsers: number; newUsers: number; churned: number }[];
  byCohort: { cohort: string; day1: number; day7: number; day30: number; day90: number }[];
  winBack: { segment: string; count: number; lastActive: string; potential: number }[];
}

export type AnalyticsProSection =
  | 'analytics-pro'
  | 'analytics-revenue'
  | 'analytics-cohort'
  | 'analytics-funnels'
  | 'analytics-clv'
  | 'analytics-retention';
