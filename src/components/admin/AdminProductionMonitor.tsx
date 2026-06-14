'use client';

import { Activity } from 'lucide-react';
import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useUIStore } from '@/stores/ui-store';
import { Alerts } from './production-monitor/Alerts';
import { GoLive } from './production-monitor/GoLive';
import { Metrics } from './production-monitor/Metrics';
import { ProductionMonitorOverview } from './production-monitor/ProductionMonitorOverview';

const SECTION_TAB: Record<string, string> = {
  'production-monitor': 'overview',
  'production-monitor-metrics': 'metrics',
  'production-monitor-alerts': 'alerts',
  'production-monitor-golive': 'golive',
};

export function AdminProductionMonitor() {
  const { adminSection, setAdminSection } = useUIStore();
  const activeTab = SECTION_TAB[adminSection] || 'overview';

  const handleTabChange = (val: string) => {
    const reverseMap: Record<string, string> = {
      overview: 'production-monitor', metrics: 'production-monitor-metrics',
      alerts: 'production-monitor-alerts', golive: 'production-monitor-golive',
    };
    if (reverseMap[val]) setAdminSection(reverseMap[val] as any);
  };

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-100 dark:bg-emerald-950/30">
          <Activity className="size-5 text-emerald-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Production Monitor</h1>
          <p className="text-sm text-muted-foreground">System metrics, alerts & go-live checklist</p>
        </div>
      </div>
      <Tabs value={activeTab} onValueChange={handleTabChange}>
        <TabsList className="flex-wrap">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="metrics">Metrics</TabsTrigger>
          <TabsTrigger value="alerts">Alerts</TabsTrigger>
          <TabsTrigger value="golive">Go-Live</TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="mt-4"><ProductionMonitorOverview /></TabsContent>
        <TabsContent value="metrics" className="mt-4"><Metrics /></TabsContent>
        <TabsContent value="alerts" className="mt-4"><Alerts /></TabsContent>
        <TabsContent value="golive" className="mt-4"><GoLive /></TabsContent>
      </Tabs>
    </div>
  );
}

export default AdminProductionMonitor;
