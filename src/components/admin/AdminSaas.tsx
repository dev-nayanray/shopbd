'use client';

import { Building2, CreditCard, Users, BarChart3, Activity } from 'lucide-react';
import React, { useEffect, useState, useCallback } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { useUIStore } from '@/stores/ui-store';
import PlansTab from './saas/PlansTab';
import SaasOverview from './saas/SaasOverview';
import SubscriptionsTab from './saas/SubscriptionsTab';
import TenantsTab from './saas/TenantsTab';
import UsageTab from './saas/UsageTab';
import type { TenantItem, PlanItem, SubscriptionItem, UsageMetricItem } from './saas/types';

type SaasTab = 'overview' | 'tenants' | 'plans' | 'subscriptions' | 'usage';

const SECTION_TAB_MAP: Record<string, SaasTab> = {
  'saas': 'overview',
  'saas-tenants': 'tenants',
  'saas-plans': 'plans',
  'saas-subscriptions': 'subscriptions',
  'saas-usage': 'usage',
};

// Mock data
const MOCK_TENANTS: TenantItem[] = [
  { id: '1', name: 'TechStore BD', slug: 'techstore-bd', subdomain: 'techstore', customDomain: 'www.techstore.com.bd', logo: null, status: 'active', plan: 'professional', userCount: 12, createdAt: '2024-06-15', ownerEmail: 'admin@techstore.com', ownerName: 'Rahim Ahmed' },
  { id: '2', name: 'Fashion Hub', slug: 'fashion-hub', subdomain: 'fashionhub', customDomain: null, logo: null, status: 'active', plan: 'starter', userCount: 5, createdAt: '2024-08-20', ownerEmail: 'fatima@fashionhub.com', ownerName: 'Fatima Begum' },
  { id: '3', name: 'HomeDecor BD', slug: 'homedecor-bd', subdomain: 'homedecor', customDomain: null, logo: null, status: 'suspended', plan: 'free', userCount: 2, createdAt: '2024-10-01', ownerEmail: 'karim@homedecor.com', ownerName: 'Karim Hossain' },
  { id: '4', name: 'OrganicShop', slug: 'organicshop', subdomain: 'organic', customDomain: 'shop.organic.com.bd', logo: null, status: 'active', plan: 'business', userCount: 8, createdAt: '2024-11-15', ownerEmail: 'nusrat@organic.com', ownerName: 'Nusrat Jahan' },
  { id: '5', name: 'SportsZone', slug: 'sportszone', subdomain: 'sportszone', customDomain: null, logo: null, status: 'active', plan: 'professional', userCount: 6, createdAt: '2025-01-10', ownerEmail: 'imran@sportszone.com', ownerName: 'Imran Khan' },
];

const MOCK_PLANS: PlanItem[] = [
  { id: '1', name: 'Free', slug: 'free', description: 'Get started for free', priceMonthly: 0, priceYearly: 0, trialDays: 0, features: ['Up to 10 products', 'Basic analytics', 'Standard support', '1 user'], limits: { products: 10, orders: 50, storage: 500 }, isActive: true, tenantCount: 45 },
  { id: '2', name: 'Starter', slug: 'starter', description: 'Perfect for small stores', priceMonthly: 499, priceYearly: 4990, trialDays: 14, features: ['Up to 100 products', 'Advanced analytics', 'Email support', '5 users', 'Custom domain'], limits: { products: 100, orders: 500, storage: 2000 }, isActive: true, tenantCount: 30 },
  { id: '3', name: 'Professional', slug: 'professional', description: 'For growing businesses', priceMonthly: 1499, priceYearly: 14990, trialDays: 14, features: ['Up to 1000 products', 'Premium analytics', 'Priority support', '25 users', 'Custom domain', 'API access', 'Multi-currency'], limits: { products: 1000, orders: 5000, storage: 10000 }, isActive: true, tenantCount: 18 },
  { id: '4', name: 'Business', slug: 'business', description: 'For large operations', priceMonthly: 4999, priceYearly: 49990, trialDays: 14, features: ['Unlimited products', 'Enterprise analytics', '24/7 support', 'Unlimited users', 'Custom domain', 'API access', 'Multi-currency', 'White label', 'Custom integrations'], limits: { products: 99999, orders: 99999, storage: 50000 }, isActive: true, tenantCount: 5 },
];

const MOCK_SUBSCRIPTIONS: SubscriptionItem[] = [
  { id: '1', tenantId: '1', tenantName: 'TechStore BD', planId: '3', planName: 'Professional', status: 'active', currentPeriodStart: '2025-01-01', currentPeriodEnd: '2025-02-01', amount: 1499, billingCycle: 'monthly' },
  { id: '2', tenantId: '2', tenantName: 'Fashion Hub', planId: '2', planName: 'Starter', status: 'active', currentPeriodStart: '2025-01-15', currentPeriodEnd: '2025-02-15', amount: 499, billingCycle: 'monthly' },
  { id: '3', tenantId: '3', tenantName: 'HomeDecor BD', planId: '1', planName: 'Free', status: 'canceled', currentPeriodStart: '2024-10-01', currentPeriodEnd: '2024-11-01', amount: 0, billingCycle: 'monthly' },
  { id: '4', tenantId: '4', tenantName: 'OrganicShop', planId: '4', planName: 'Business', status: 'active', currentPeriodStart: '2025-02-01', currentPeriodEnd: '2025-03-01', amount: 4999, billingCycle: 'monthly' },
  { id: '5', tenantId: '5', tenantName: 'SportsZone', planId: '3', planName: 'Professional', status: 'trialing', currentPeriodStart: '2025-01-10', currentPeriodEnd: '2025-01-24', amount: 0, billingCycle: 'monthly' },
];

const MOCK_USAGE: UsageMetricItem[] = [
  { tenantId: '1', tenantName: 'TechStore BD', metrics: { apiCalls: 85000, apiLimit: 100000, storage: 4200, storageLimit: 5000, bandwidth: 6200, bandwidthLimit: 10000, users: 12, usersLimit: 25 } },
  { tenantId: '2', tenantName: 'Fashion Hub', metrics: { apiCalls: 15000, apiLimit: 50000, storage: 800, storageLimit: 2000, bandwidth: 1200, bandwidthLimit: 5000, users: 5, usersLimit: 5 } },
  { tenantId: '4', tenantName: 'OrganicShop', metrics: { apiCalls: 45000, apiLimit: 200000, storage: 2800, storageLimit: 10000, bandwidth: 3800, bandwidthLimit: 20000, users: 8, usersLimit: 999 } },
  { tenantId: '5', tenantName: 'SportsZone', metrics: { apiCalls: 32000, apiLimit: 100000, storage: 1500, storageLimit: 5000, bandwidth: 2100, bandwidthLimit: 10000, users: 6, usersLimit: 25 } },
];

export function AdminSaas() {
  const { adminSection, setAdminSection } = useUIStore();
  const [loading, setLoading] = useState(true);
  const [tenants, setTenants] = useState<TenantItem[]>([]);
  const [plans, setPlans] = useState<PlanItem[]>([]);
  const [subscriptions, setSubscriptions] = useState<SubscriptionItem[]>([]);
  const [usageData, setUsageData] = useState<UsageMetricItem[]>([]);

  const getActiveTab = (): SaasTab => {
    return SECTION_TAB_MAP[adminSection] || 'overview';
  };

  const fetchData = useCallback(async () => {
    try {
      const [tenantsRes, plansRes] = await Promise.all([
        fetch('/api/saas/tenants'),
        fetch('/api/saas/plans'),
      ]);

      if (tenantsRes.ok) {
        const json = await tenantsRes.json();
        const tenantData = (json.tenants || json || []).map((t: Record<string, unknown>) => ({
          id: t.id, name: t.name || '', slug: t.slug || '', subdomain: t.subdomain || '', customDomain: t.customDomain || null,
          logo: t.logo || null, status: t.status || 'active', plan: t.plan || 'free',
          userCount: (t.users as unknown[])?.length || 0, createdAt: t.createdAt || new Date().toISOString(),
          ownerEmail: t.ownerEmail || '', ownerName: t.ownerName || null,
        }));
        setTenants(tenantData);
      } else {
        setTenants(MOCK_TENANTS);
      }

      if (plansRes.ok) {
        const json = await plansRes.json();
        const planData = (json.plans || json || []).map((p: Record<string, unknown>) => ({
          id: p.id, name: p.name || '', slug: p.slug || '', description: p.description || null,
          priceMonthly: p.priceMonthly || 0, priceYearly: p.priceYearly || 0, trialDays: p.trialDays || 14,
          features: typeof p.features === 'string' ? JSON.parse(p.features) : (p.features || []),
          limits: typeof p.limits === 'string' ? JSON.parse(p.limits) : (p.limits || {}),
          isActive: p.isActive !== false, tenantCount: 0,
        }));
        setPlans(planData);
      } else {
        setPlans(MOCK_PLANS);
      }

      setSubscriptions(MOCK_SUBSCRIPTIONS);
      setUsageData(MOCK_USAGE);
    } catch {
      setTenants(MOCK_TENANTS);
      setPlans(MOCK_PLANS);
      setSubscriptions(MOCK_SUBSCRIPTIONS);
      setUsageData(MOCK_USAGE);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleTabChange = (tab: string) => {
    const reverseMap: Record<string, string> = {
      overview: 'saas', tenants: 'saas-tenants', plans: 'saas-plans',
      subscriptions: 'saas-subscriptions', usage: 'saas-usage',
    };
    const section = reverseMap[tab] || 'saas';
    setAdminSection(section as typeof adminSection);
  };

  if (loading) {
    return (
      <div className="p-4 lg:p-6 space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid gap-4 sm:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-[80px]" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">SaaS Platform</h1>
        <p className="text-muted-foreground">Manage tenants, plans, subscriptions, and usage.</p>
      </div>

      <Tabs value={getActiveTab()} onValueChange={handleTabChange}>
        <TabsList className="flex flex-wrap h-auto gap-1">
          <TabsTrigger value="overview" className="gap-2"><Activity className="h-4 w-4" /> Overview</TabsTrigger>
          <TabsTrigger value="tenants" className="gap-2"><Building2 className="h-4 w-4" /> Tenants</TabsTrigger>
          <TabsTrigger value="plans" className="gap-2"><CreditCard className="h-4 w-4" /> Plans</TabsTrigger>
          <TabsTrigger value="subscriptions" className="gap-2"><Users className="h-4 w-4" /> Subscriptions</TabsTrigger>
          <TabsTrigger value="usage" className="gap-2"><BarChart3 className="h-4 w-4" /> Usage</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-6">
          <SaasOverview loading={false} />
        </TabsContent>
        <TabsContent value="tenants" className="mt-6">
          <TenantsTab tenants={tenants} loading={false} onRefresh={fetchData} />
        </TabsContent>
        <TabsContent value="plans" className="mt-6">
          <PlansTab plans={plans} loading={false} onRefresh={fetchData} />
        </TabsContent>
        <TabsContent value="subscriptions" className="mt-6">
          <SubscriptionsTab subscriptions={subscriptions} loading={false} onRefresh={fetchData} />
        </TabsContent>
        <TabsContent value="usage" className="mt-6">
          <UsageTab usageData={usageData} loading={false} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default AdminSaas;
