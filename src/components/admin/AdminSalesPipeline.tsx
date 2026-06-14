'use client';

import { Briefcase, Users, DollarSign, FileSignature, TrendingUp, BarChart3 } from 'lucide-react';
import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useUIStore, type AdminSection } from '@/stores/ui-store';
import { Commissions } from './sales-pipeline/Commissions';
import { Contracts } from './sales-pipeline/Contracts';
import { Deals } from './sales-pipeline/Deals';
import { Leads } from './sales-pipeline/Leads';
import { SalesPipelineOverview } from './sales-pipeline/SalesPipelineOverview';

type SalesTab = 'overview' | 'leads' | 'deals' | 'commissions' | 'contracts';

const TAB_CONFIG: Array<{ value: SalesTab; label: string; icon: React.ElementType; adminSection: AdminSection }> = [
  { value: 'overview', label: 'Overview', icon: BarChart3, adminSection: 'sales-pipeline' },
  { value: 'leads', label: 'Leads', icon: Users, adminSection: 'sales-pipeline-leads' },
  { value: 'deals', label: 'Deals', icon: TrendingUp, adminSection: 'sales-pipeline-deals' },
  { value: 'commissions', label: 'Commissions', icon: DollarSign, adminSection: 'sales-pipeline-commissions' },
  { value: 'contracts', label: 'Contracts', icon: FileSignature, adminSection: 'sales-pipeline-contracts' },
];

function sectionToTab(section: AdminSection): SalesTab {
  const match = TAB_CONFIG.find((t) => t.adminSection === section);
  return match ? match.value : 'overview';
}

export function AdminSalesPipeline() {
  const { adminSection, setAdminSection } = useUIStore();
  const activeTab = sectionToTab(adminSection);

  function handleTabChange(value: string) {
    const tab = value as SalesTab;
    const match = TAB_CONFIG.find((t) => t.value === tab);
    if (match) setAdminSection(match.adminSection);
  }

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2"><Briefcase className="size-6 text-emerald-600" /> Sales Pipeline</h1>
        <p className="text-muted-foreground">Manage leads, deals, commissions, and contracts</p>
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

        <TabsContent value="overview" className="mt-4"><SalesPipelineOverview /></TabsContent>
        <TabsContent value="leads" className="mt-4"><Leads /></TabsContent>
        <TabsContent value="deals" className="mt-4"><Deals /></TabsContent>
        <TabsContent value="commissions" className="mt-4"><Commissions /></TabsContent>
        <TabsContent value="contracts" className="mt-4"><Contracts /></TabsContent>
      </Tabs>
    </div>
  );
}

export default AdminSalesPipeline;
