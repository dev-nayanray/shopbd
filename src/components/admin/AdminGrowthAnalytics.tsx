'use client';

import { TrendingUp, Users, Filter, MousePointer, Activity } from 'lucide-react';
import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useUIStore } from '@/stores/ui-store';
import { Cohorts } from './growth-analytics/Cohorts';
import { Funnel } from './growth-analytics/Funnel';
import { GrowthAnalyticsOverview } from './growth-analytics/GrowthAnalyticsOverview';
import { Usage } from './growth-analytics/Usage';

const tabMap: Record<string, string> = {
  'growth-analytics': 'overview',
  'growth-analytics-cohorts': 'cohorts',
  'growth-analytics-funnel': 'funnel',
  'growth-analytics-usage': 'usage',
};
const reverseMap: Record<string, string> = Object.fromEntries(
  Object.entries(tabMap).map(([k, v]) => [v, k])
);

export function AdminGrowthAnalytics() {
  const adminSection = useUIStore((s) => s.adminSection);
  const navigate = useUIStore((s) => s.navigate);
  const activeTab = tabMap[adminSection] || 'overview';

  const handleTabChange = (value: string) => {
    const section = reverseMap[value];
    if (section) navigate(section);
  };

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <TrendingUp className="size-6 text-emerald-600" /> Growth Analytics
        </h1>
        <p className="text-muted-foreground">Cohort analysis, activation funnels, and usage metrics</p>
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-6">
        <TabsList className="w-full sm:w-auto flex-wrap h-auto gap-1 bg-muted p-1">
          <TabsTrigger value="overview" className="gap-2"><Activity className="size-4" /> Overview</TabsTrigger>
          <TabsTrigger value="cohorts" className="gap-2"><Users className="size-4" /> Cohorts</TabsTrigger>
          <TabsTrigger value="funnel" className="gap-2"><Filter className="size-4" /> Funnel</TabsTrigger>
          <TabsTrigger value="usage" className="gap-2"><MousePointer className="size-4" /> Usage</TabsTrigger>
        </TabsList>
        <TabsContent value="overview"><GrowthAnalyticsOverview /></TabsContent>
        <TabsContent value="cohorts"><Cohorts /></TabsContent>
        <TabsContent value="funnel"><Funnel /></TabsContent>
        <TabsContent value="usage"><Usage /></TabsContent>
      </Tabs>
    </div>
  );
}

export default AdminGrowthAnalytics;
