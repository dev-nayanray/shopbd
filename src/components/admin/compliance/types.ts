export interface DataSubjectRequest {
  id: string;
  type: 'access' | 'erasure' | 'rectification' | 'portability' | 'objection';
  requester: string;
  status: 'pending' | 'in_progress' | 'completed' | 'rejected';
  date: string;
  daysRemaining: number;
}

export interface ConsentRecord {
  id: string;
  purpose: string;
  description: string;
  consentRate: number;
  totalRecords: number;
  lastUpdated: string;
  required: boolean;
}

export interface ProcessingActivity {
  id: string;
  name: string;
  category: string;
  legalBasis: string;
  dataTypes: string[];
  recipients: string;
  retention: string;
}

export interface CookieCategory {
  id: string;
  name: string;
  description: string;
  required: boolean;
  enabled: boolean;
  cookies: number;
}

export interface ConsentLogEntry {
  id: string;
  ip: string;
  timestamp: string;
  accepted: boolean;
  categories: string[];
  userAgent: string;
}

export interface DataExportRequest {
  id: string;
  requester: string;
  type: 'full_export' | 'partial_export' | 'deletion';
  status: 'pending' | 'processing' | 'completed' | 'failed';
  requestedAt: string;
  completedAt: string | null;
  size: string | null;
}

export interface Policy {
  id: string;
  name: string;
  type: 'privacy' | 'terms' | 'return' | 'cookie';
  version: string;
  status: 'published' | 'draft' | 'review';
  lastUpdated: string;
  effectiveDate: string;
}

export const DSR_TYPE_COLORS: Record<string, string> = {
  access: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  erasure: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
  rectification: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  portability: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
  objection: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300',
};

export const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  in_progress: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  completed: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
  rejected: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
  failed: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
  processing: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  published: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
  draft: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300',
  review: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
};
