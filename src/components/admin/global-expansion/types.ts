export interface Region {
  id: string;
  code: string;
  name: string;
  status: 'active' | 'planned';
  marketSize: string;
  revenue: string;
  countries: number;
  currencies: number;
  settings: { taxEnabled: boolean; localFulfillment: boolean; currency: string };
}

export interface Language {
  id: string;
  code: string;
  name: string;
  nativeName: string;
  rtl: boolean;
  progress: number;
  missingKeys: number;
  totalKeys: number;
  status: 'active' | 'in_progress' | 'planned';
}

export interface PaymentMethod {
  id: string;
  name: string;
  region: string;
  type: 'card' | 'bank' | 'wallet' | 'cash';
  enabled: boolean;
  fee: string;
  currency: string;
}

export const REGION_STATUS_COLORS: Record<string, string> = {
  active: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
  planned: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
};

export const LANGUAGE_STATUS_COLORS: Record<string, string> = {
  active: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
  in_progress: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  planned: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
};
