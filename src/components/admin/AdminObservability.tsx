'use client';

import {
  Activity, AlertTriangle, BarChart3, Heart,
} from 'lucide-react';
import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useUIStore, type AdminSection } from '@/stores/ui-store';
import { ErrorsTab } from './observability/ErrorsTab';
import { HealthTab } from './observability/HealthTab';
import { ObservabilityOverview } from './observability/ObservabilityOverview';
import { PerformanceTab } from './observability/PerformanceTab';

type ObservabilityTab = 'overview' | 'errors' | 'performance' | 'health';

const TAB_CONFIG: Array<{
  value: ObservabilityTab;
  label: string;
  icon: React.ElementType;
  adminSection: AdminSection;
}> = [
  { value: 'overview', label: 'Overview', icon: Activity, adminSection: 'observability' },
  { value: 'errors', label: 'Errors', icon: AlertTriangle, adminSection: 'observability-errors' },
  { value: 'performance', label: 'Performance', icon: BarChart3, adminSection: 'observability-performance' },
  { value: 'health', label: 'Health', icon: Heart, adminSection: 'observability-health' },
];

function sectionToTab(section: AdminSection): ObservabilityTab {
  const match = TAB_CONFIG.find((t) => t.adminSection === section);
  return match ? match.value : 'overview';
}

export function AdminObservability() {
  const { adminSection, setAdminSection } = useUIStore();
  const activeTab = sectionToTab(adminSection);

  function handleTabChange(value: string) {
    const tab = value as ObservabilityTab;
    const match = TAB_CONFIG.find((t) => t.value === tab);
    if (match) setAdminSection(match.adminSection);
  }

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Observability</h1>
        <p className="text-muted-foreground">Monitor errors, performance and system health</p>
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange}>
        <TabsList className="flex-wrap h-auto gap-1 bg-muted/50 p-1">
          {TAB_CONFIG.map((tab) => (
            <TabsTrigger
              key={tab.value}
              value={tab.value}
              className="gap-1.5 text-xs data-[state=active]:bg-emerald-600 data-[state=active]:text-white"
            >
              <tab.icon className="size-3.5" />
              <span className="hidden sm:inline">{tab.label}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="overview" className="mt-4"><ObservabilityOverview /></TabsContent>
        <TabsContent value="errors" className="mt-4"><ErrorsTab /></TabsContent>
        <TabsContent value="performance" className="mt-4"><PerformanceTab /></TabsContent>
        <TabsContent value="health" className="mt-4"><HealthTab /></TabsContent>
      </Tabs>
    </div>
  );
}

export default AdminObservability;
