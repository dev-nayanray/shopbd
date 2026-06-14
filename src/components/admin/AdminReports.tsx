'use client';

import {
  FileBarChart, Clock, SlidersHorizontal, BarChart3,
} from 'lucide-react';
import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useUIStore, type AdminSection } from '@/stores/ui-store';
import { CustomReports } from './reports/CustomReports';
import { ReportsOverview } from './reports/ReportsOverview';
import { ReportTemplates } from './reports/ReportTemplates';
import { ScheduledReports } from './reports/ScheduledReports';

type ReportsTab = 'overview' | 'templates' | 'scheduled' | 'custom';

const TAB_CONFIG: Array<{
  value: ReportsTab;
  label: string;
  icon: React.ElementType;
  adminSection: AdminSection;
}> = [
  { value: 'overview', label: 'Overview', icon: BarChart3, adminSection: 'reports' },
  { value: 'templates', label: 'Templates', icon: FileBarChart, adminSection: 'reports' },
  { value: 'scheduled', label: 'Scheduled', icon: Clock, adminSection: 'reports-scheduled' },
  { value: 'custom', label: 'Custom', icon: SlidersHorizontal, adminSection: 'reports' },
];

function sectionToTab(section: AdminSection): ReportsTab {
  const match = TAB_CONFIG.find((t) => t.adminSection === section);
  return match ? match.value : 'overview';
}

export function AdminReports() {
  const { adminSection, setAdminSection } = useUIStore();
  const activeTab = sectionToTab(adminSection);

  function handleTabChange(value: string) {
    const tab = value as ReportsTab;
    const match = TAB_CONFIG.find((t) => t.value === tab);
    if (match) setAdminSection(match.adminSection);
  }

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Enterprise Reports</h1>
        <p className="text-muted-foreground">Generate, schedule and download business reports</p>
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

        <TabsContent value="overview" className="mt-4"><ReportsOverview /></TabsContent>
        <TabsContent value="templates" className="mt-4"><ReportTemplates /></TabsContent>
        <TabsContent value="scheduled" className="mt-4"><ScheduledReports /></TabsContent>
        <TabsContent value="custom" className="mt-4"><CustomReports /></TabsContent>
      </Tabs>
    </div>
  );
}

export default AdminReports;
