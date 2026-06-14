'use client';

import { Rocket } from 'lucide-react';
import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useUIStore } from '@/stores/ui-store';
import { Deployments } from './devops/Deployments';
import { DevOpsOverview } from './devops/DevOpsOverview';
import { DisasterRecovery } from './devops/DisasterRecovery';
import { Infrastructure } from './devops/Infrastructure';
import { Scaling } from './devops/Scaling';

const SECTION_TAB: Record<string, string> = {
  'devops': 'overview',
  'devops-deployments': 'deployments',
  'devops-infrastructure': 'infrastructure',
  'devops-scaling': 'scaling',
  'devops-disaster-recovery': 'disaster-recovery',
};

export function AdminDevOps() {
  const { adminSection, setAdminSection } = useUIStore();
  const activeTab = SECTION_TAB[adminSection] || 'overview';

  const handleTabChange = (val: string) => {
    const reverseMap: Record<string, string> = {
      overview: 'devops', deployments: 'devops-deployments',
      infrastructure: 'devops-infrastructure', scaling: 'devops-scaling',
      'disaster-recovery': 'devops-disaster-recovery',
    };
    if (reverseMap[val]) setAdminSection(reverseMap[val] as any);
  };

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-100 dark:bg-emerald-950/30">
          <Rocket className="size-5 text-emerald-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">DevOps Center</h1>
          <p className="text-sm text-muted-foreground">Deployments, infrastructure, scaling & disaster recovery</p>
        </div>
      </div>
      <Tabs value={activeTab} onValueChange={handleTabChange}>
        <TabsList className="flex-wrap">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="deployments">Deployments</TabsTrigger>
          <TabsTrigger value="infrastructure">Infrastructure</TabsTrigger>
          <TabsTrigger value="scaling">Scaling</TabsTrigger>
          <TabsTrigger value="disaster-recovery">Disaster Recovery</TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="mt-4"><DevOpsOverview /></TabsContent>
        <TabsContent value="deployments" className="mt-4"><Deployments /></TabsContent>
        <TabsContent value="infrastructure" className="mt-4"><Infrastructure /></TabsContent>
        <TabsContent value="scaling" className="mt-4"><Scaling /></TabsContent>
        <TabsContent value="disaster-recovery" className="mt-4"><DisasterRecovery /></TabsContent>
      </Tabs>
    </div>
  );
}

export default AdminDevOps;
