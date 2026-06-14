export interface CrmContact {
  id: string;
  type: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  company: string | null;
  jobTitle: string | null;
  leadScore: number;
  lifecycleStage: string;
  status: string;
  value: number;
  source: string | null;
  industry: string | null;
  lastContactedAt: string | null;
  createdAt: string;
  _count?: { deals: number; activities: number; tasks: number };
}

export interface CrmDeal {
  id: string;
  contactId: string;
  title: string;
  value: number;
  stage: string;
  probability: number;
  expectedCloseDate: string | null;
  ownerId: string | null;
  createdAt: string;
  contact?: { id: string; firstName: string; lastName: string; email: string; company: string | null };
}

export interface CrmTask {
  id: string;
  contactId: string | null;
  dealId: string | null;
  title: string;
  description: string | null;
  dueDate: string | null;
  priority: string;
  status: string;
  type: string;
  assigneeId: string | null;
  contact?: { id: string; firstName: string; lastName: string } | null;
  createdAt: string;
}

export interface CrmActivity {
  id: string;
  contactId: string;
  type: string;
  subject: string;
  description: string | null;
  outcome: string | null;
  createdAt: string;
  contact?: { id: string; firstName: string; lastName: string };
}

export interface CrmCommunication {
  id: string;
  contactId: string;
  channel: string;
  direction: string;
  subject: string | null;
  content: string;
  status: string;
  createdAt: string;
  contact?: { id: string; firstName: string; lastName: string; email: string };
}

export interface SalesTeamMember {
  id: string;
  userId: string;
  role: string;
  team: string | null;
  quota: number;
  commissionRate: number;
  region: string | null;
  user?: { id: string; name: string | null; email: string; avatar: string | null };
}

export const STAGE_LABELS: Record<string, string> = {
  qualification: 'Qualification',
  needs_analysis: 'Needs Analysis',
  proposal: 'Proposal',
  negotiation: 'Negotiation',
  closed_won: 'Closed Won',
  closed_lost: 'Closed Lost',
};

export const STAGE_COLORS: Record<string, string> = {
  qualification: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200',
  needs_analysis: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  proposal: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900/30 dark:text-cyan-300',
  negotiation: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
  closed_won: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
  closed_lost: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
};

export const PRIORITY_COLORS: Record<string, string> = {
  low: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  medium: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
  high: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300',
  urgent: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
};

export function formatCurrency(amount: number) {
  return new Intl.NumberFormat('en-BD', { style: 'currency', currency: 'BDT', minimumFractionDigits: 0 }).format(amount);
}

export function formatDateShort(dateStr: string | null) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatRelativeTime(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return formatDateShort(dateStr);
}
