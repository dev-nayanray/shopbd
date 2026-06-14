'use client';

import { Rocket, LayoutDashboard, ClipboardList, Target, ShieldCheck } from 'lucide-react';
import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useUIStore } from '@/stores/ui-store';
import { Checklist } from './launch/Checklist';
import { LaunchOverview } from './launch/LaunchOverview';
import { Security } from './launch/Security';
import { Strategy } from './launch/Strategy';

const tabMap: Record<string, string> = {
  'launch': 'overview',
  'launch-checklist': 'checklist',
  'launch-strategy': 'strategy',
  'launch-security': 'security',
};
const reverseMap: Record<string, string> = Object.fromEntries(
  Object.entries(tabMap).map(([k, v]) => [v, k])
);

export function AdminLaunch() {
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
          <Rocket className="size-6 text-emerald-600" /> Launch
        </h1>
        <p className="text-muted-foreground">Go-live checklist, strategy, and security audit</p>
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-6">
        <TabsList className="w-full sm:w-auto flex-wrap h-auto gap-1 bg-muted p-1">
          <TabsTrigger value="overview" className="gap-2"><LayoutDashboard className="size-4" /> Overview</TabsTrigger>
          <TabsTrigger value="checklist" className="gap-2"><ClipboardList className="size-4" /> Checklist</TabsTrigger>
          <TabsTrigger value="strategy" className="gap-2"><Target className="size-4" /> Strategy</TabsTrigger>
          <TabsTrigger value="security" className="gap-2"><ShieldCheck className="size-4" /> Security</TabsTrigger>
        </TabsList>
        <TabsContent value="overview"><LaunchOverview /></TabsContent>
        <TabsContent value="checklist"><Checklist /></TabsContent>
        <TabsContent value="strategy"><Strategy /></TabsContent>
        <TabsContent value="security"><Security /></TabsContent>
      </Tabs>
    </div>
  );
}

export default AdminLaunch;
