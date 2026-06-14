'use client';

import { Shield, Zap, ArrowRightLeft, BarChart3, Server, RotateCcw } from 'lucide-react';
import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useUIStore, type AdminSection } from '@/stores/ui-store';
import { CircuitBreakers } from './reliability/CircuitBreakers';
import { DisasterRecovery } from './reliability/DisasterRecovery';
import { Failover } from './reliability/Failover';
import { ReliabilityOverview } from './reliability/ReliabilityOverview';

type ReliabilityTab = 'overview' | 'disaster-recovery' | 'circuit-breakers' | 'failover';

const TAB_CONFIG: Array<{ value: ReliabilityTab; label: string; icon: React.ElementType; adminSection: AdminSection }> = [
  { value: 'overview', label: 'Overview', icon: BarChart3, adminSection: 'reliability' },
  { value: 'disaster-recovery', label: 'DR', icon: RotateCcw, adminSection: 'reliability-disaster-recovery' },
  { value: 'circuit-breakers', label: 'Breakers', icon: Zap, adminSection: 'reliability-circuit-breakers' },
  { value: 'failover', label: 'Failover', icon: ArrowRightLeft, adminSection: 'reliability-failover' },
];

function sectionToTab(section: AdminSection): ReliabilityTab {
  const match = TAB_CONFIG.find((t) => t.adminSection === section);
  return match ? match.value : 'overview';
}

export function AdminReliability() {
  const { adminSection, setAdminSection } = useUIStore();
  const activeTab = sectionToTab(adminSection);

  function handleTabChange(value: string) {
    const tab = value as ReliabilityTab;
    const match = TAB_CONFIG.find((t) => t.value === tab);
    if (match) setAdminSection(match.adminSection);
  }

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2"><Shield className="size-6 text-emerald-600" /> Reliability</h1>
        <p className="text-muted-foreground">Disaster recovery, circuit breakers, and failover management</p>
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange}>
        <TabsList className="flex-wrap h-auto gap-1 bg-muted/50 p-1">
          {TAB_CONFIG.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value} className="gap-1.5 text-xs data-[state=active]:bg-emerald-600 data-[state=active]:text-white">
              <tab.icon className="size-3.5" />
              <span className="hidden sm:inline">{tab.label}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="overview" className="mt-4"><ReliabilityOverview /></TabsContent>
        <TabsContent value="disaster-recovery" className="mt-4"><DisasterRecovery /></TabsContent>
        <TabsContent value="circuit-breakers" className="mt-4"><CircuitBreakers /></TabsContent>
        <TabsContent value="failover" className="mt-4"><Failover /></TabsContent>
      </Tabs>
    </div>
  );
}

export default AdminReliability;
