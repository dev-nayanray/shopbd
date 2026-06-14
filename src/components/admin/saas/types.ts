export interface TenantItem {
  id: string;
  name: string;
  slug: string;
  subdomain: string;
  customDomain: string | null;
  logo: string | null;
  status: 'active' | 'suspended' | 'archived';
  plan: string;
  userCount: number;
  createdAt: string;
  ownerEmail: string;
  ownerName: string | null;
}

export interface PlanItem {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  priceMonthly: number;
  priceYearly: number;
  trialDays: number;
  features: string[];
  limits: Record<string, number>;
  isActive: boolean;
  tenantCount: number;
}

export interface SubscriptionItem {
  id: string;
  tenantId: string;
  tenantName: string;
  planId: string;
  planName: string;
  status: 'trialing' | 'active' | 'past_due' | 'canceled' | 'unpaid';
  currentPeriodStart: string;
  currentPeriodEnd: string;
  amount: number;
  billingCycle: 'monthly' | 'yearly';
}

export interface UsageMetricItem {
  tenantId: string;
  tenantName: string;
  metrics: {
    apiCalls: number;
    apiLimit: number;
    storage: number;
    storageLimit: number;
    bandwidth: number;
    bandwidthLimit: number;
    users: number;
    usersLimit: number;
  };
}

export type SaasTab = 'overview' | 'tenants' | 'plans' | 'subscriptions' | 'usage';
