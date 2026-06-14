export interface SupportTicket {
  id: string;
  subject: string;
  category: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  status: 'open' | 'in_progress' | 'sla_at_risk' | 'resolved' | 'closed';
  customer: string;
  assignee: string | null;
  createdAt: string;
  slaDeadline: string;
  channel: 'email' | 'chat' | 'phone' | 'social';
}

export interface SLAConfig {
  id: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  responseTime: number;
  resolutionTime: number;
  escalationAfter: number;
  businessHoursOnly: boolean;
}

export interface KBArticle {
  id: string;
  title: string;
  category: string;
  author: string;
  status: 'published' | 'draft' | 'review';
  views: number;
  helpfulYes: number;
  helpfulNo: number;
  updatedAt: string;
}

export interface AIAgentConfig {
  id: string;
  name: string;
  enabled: boolean;
  autoRespond: boolean;
  escalationThreshold: number;
  trainedOnKB: string[];
  accuracy: number;
  resolvedCount: number;
  escalatedCount: number;
}

export const PRIORITY_COLORS: Record<string, string> = {
  critical: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
  high: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300',
  medium: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  low: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
};

export const STATUS_COLORS: Record<string, string> = {
  open: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  in_progress: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  sla_at_risk: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
  resolved: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
  closed: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300',
};
