export type LeadStage = 'Lead' | 'Qualified' | 'Proposal' | 'Negotiation' | 'Closed Won' | 'Closed Lost';
export type LeadSource = 'Website' | 'Referral' | 'LinkedIn' | 'Cold Call' | 'Trade Show' | 'Inbound';

export interface Lead {
  id: string;
  company: string;
  contactName: string;
  estimatedValue: number;
  probability: number;
  stage: LeadStage;
  source: LeadSource;
  nextFollowUp: string;
  assignedTo: string | null;
}

export type DealStage = 'Discovery' | 'Proposal' | 'Negotiation' | 'Closed Won' | 'Closed Lost';

export interface Deal {
  id: string;
  name: string;
  company: string;
  value: number;
  probability: number;
  stage: DealStage;
  closeDate: string;
  owner: string;
}

export interface Commission {
  id: string;
  repName: string;
  earned: number;
  pending: number;
  paidOut: number;
  deals: number;
  payoutDate: string;
}

export interface Contract {
  id: string;
  company: string;
  value: string;
  terms: string;
  startDate: string;
  renewalDate: string;
  status: 'active' | 'expiring' | 'expired' | 'draft';
}

export const LEAD_STAGE_COLORS: Record<string, string> = {
  Lead: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300',
  Qualified: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  Proposal: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  Negotiation: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300',
  'Closed Won': 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
  'Closed Lost': 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
};

export const CONTRACT_STATUS_COLORS: Record<string, string> = {
  active: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
  expiring: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  expired: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
  draft: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300',
};
