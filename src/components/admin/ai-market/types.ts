export interface AiAgent {
  id: string;
  name: string;
  description: string;
  category: string;
  version: string;
  rating: number;
  installCount: number;
  price: number;
  isPublic: boolean;
  status: string;
  config: string;
  skills: string | null;
  createdAt: string;
}

export interface AgentInstallation {
  id: string;
  agentId: string;
  config: string | null;
  isActive: boolean;
  lastRunAt: string | null;
  createdAt: string;
}

export const CATEGORY_COLORS: Record<string, string> = {
  inventory: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  marketing: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  pricing: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
  seo: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
  support: 'bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-300',
  sales: 'bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-300',
  analytics: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300',
};
