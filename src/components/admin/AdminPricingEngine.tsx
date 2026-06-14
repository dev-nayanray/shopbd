'use client';

import { DollarSign } from 'lucide-react';
import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useUIStore } from '@/stores/ui-store';
import { AddOns } from './pricing-engine/AddOns';
import { Coupons } from './pricing-engine/Coupons';
import { Features } from './pricing-engine/Features';
import { Plans } from './pricing-engine/Plans';
import { PricingOverview } from './pricing-engine/PricingOverview';

const SECTION_TAB: Record<string, string> = {
  'pricing-engine': 'overview',
  'pricing-engine-plans': 'plans',
  'pricing-engine-features': 'features',
  'pricing-engine-addons': 'addons',
  'pricing-engine-coupons': 'coupons',
};

export function AdminPricingEngine() {
  const { adminSection, setAdminSection } = useUIStore();
  const activeTab = SECTION_TAB[adminSection] || 'overview';

  const handleTabChange = (val: string) => {
    const reverseMap: Record<string, string> = {
      overview: 'pricing-engine', plans: 'pricing-engine-plans',
      features: 'pricing-engine-features', addons: 'pricing-engine-addons',
      coupons: 'pricing-engine-coupons',
    };
    if (reverseMap[val]) setAdminSection(reverseMap[val] as any);
  };

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-100 dark:bg-emerald-950/30">
          <DollarSign className="size-5 text-emerald-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Pricing Engine</h1>
          <p className="text-sm text-muted-foreground">Plans, feature gates, add-ons & coupons</p>
        </div>
      </div>
      <Tabs value={activeTab} onValueChange={handleTabChange}>
        <TabsList className="flex-wrap">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="plans">Plans</TabsTrigger>
          <TabsTrigger value="features">Feature Gates</TabsTrigger>
          <TabsTrigger value="addons">Add-ons</TabsTrigger>
          <TabsTrigger value="coupons">Coupons</TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="mt-4"><PricingOverview /></TabsContent>
        <TabsContent value="plans" className="mt-4"><Plans /></TabsContent>
        <TabsContent value="features" className="mt-4"><Features /></TabsContent>
        <TabsContent value="addons" className="mt-4"><AddOns /></TabsContent>
        <TabsContent value="coupons" className="mt-4"><Coupons /></TabsContent>
      </Tabs>
    </div>
  );
}

export default AdminPricingEngine;
