'use client';

import {
  Building2, BarChart3, BookOpen, FileText, Receipt, PieChart, Calculator, Truck, Landmark,
} from 'lucide-react';
import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useUIStore, type AdminSection } from '@/stores/ui-store';
import { ErpAssets } from './erp/ErpAssets';
import { ErpChartOfAccounts } from './erp/ErpChartOfAccounts';
import { ErpCostCenters } from './erp/ErpCostCenters';
import { ErpDashboard } from './erp/ErpDashboard';
import { ErpFinancialStatements } from './erp/ErpFinancialStatements';
import { ErpJournalEntries } from './erp/ErpJournalEntries';
import { ErpOverview } from './erp/ErpOverview';
import { ErpVendorBills } from './erp/ErpVendorBills';

type ErpTab = 'overview' | 'dashboard' | 'chart-of-accounts' | 'journal-entries' | 'vendor-bills' | 'cost-centers' | 'financial-statements' | 'assets';

const TAB_CONFIG: Array<{
  value: ErpTab;
  label: string;
  icon: React.ElementType;
  adminSection: AdminSection;
}> = [
  { value: 'overview', label: 'Overview', icon: BarChart3, adminSection: 'erp' },
  { value: 'dashboard', label: 'Dashboard', icon: Landmark, adminSection: 'erp-dashboard' },
  { value: 'chart-of-accounts', label: 'Accounts', icon: BookOpen, adminSection: 'erp-chart-of-accounts' },
  { value: 'journal-entries', label: 'Journal', icon: FileText, adminSection: 'erp-journal-entries' },
  { value: 'vendor-bills', label: 'Bills', icon: Receipt, adminSection: 'erp-vendor-bills' },
  { value: 'cost-centers', label: 'Cost Centers', icon: PieChart, adminSection: 'erp-cost-centers' },
  { value: 'financial-statements', label: 'Statements', icon: Calculator, adminSection: 'erp-financial-statements' },
  { value: 'assets', label: 'Assets', icon: Truck, adminSection: 'erp-assets' },
];

function sectionToTab(section: AdminSection): ErpTab {
  const match = TAB_CONFIG.find((t) => t.adminSection === section);
  return match ? match.value : 'overview';
}

export function AdminErp() {
  const { adminSection, setAdminSection } = useUIStore();
  const activeTab = sectionToTab(adminSection);

  function handleTabChange(value: string) {
    const tab = value as ErpTab;
    const match = TAB_CONFIG.find((t) => t.value === tab);
    if (match) setAdminSection(match.adminSection);
  }

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">ERP / Finance</h1>
        <p className="text-muted-foreground">Manage accounts, journal entries, bills, and financial reporting</p>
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

        <TabsContent value="overview" className="mt-4"><ErpOverview /></TabsContent>
        <TabsContent value="dashboard" className="mt-4"><ErpDashboard /></TabsContent>
        <TabsContent value="chart-of-accounts" className="mt-4"><ErpChartOfAccounts /></TabsContent>
        <TabsContent value="journal-entries" className="mt-4"><ErpJournalEntries /></TabsContent>
        <TabsContent value="vendor-bills" className="mt-4"><ErpVendorBills /></TabsContent>
        <TabsContent value="cost-centers" className="mt-4"><ErpCostCenters /></TabsContent>
        <TabsContent value="financial-statements" className="mt-4"><ErpFinancialStatements /></TabsContent>
        <TabsContent value="assets" className="mt-4"><ErpAssets /></TabsContent>
      </Tabs>
    </div>
  );
}

export default AdminErp;
