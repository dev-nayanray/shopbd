'use client';

import { DollarSign, LayoutDashboard, Receipt, TrendingUp } from 'lucide-react';
import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useUIStore } from '@/stores/ui-store';
import { Dashboard } from './finance/Dashboard';
import { Expenses } from './finance/Expenses';
import { FinanceOverview } from './finance/FinanceOverview';
import { Forecasting } from './finance/Forecasting';

const tabMap: Record<string, string> = {
  'finance': 'overview',
  'finance-dashboard': 'dashboard',
  'finance-expenses': 'expenses',
  'finance-forecasting': 'forecasting',
};
const reverseMap: Record<string, string> = Object.fromEntries(
  Object.entries(tabMap).map(([k, v]) => [v, k])
);

export function AdminFinance() {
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
          <DollarSign className="size-6 text-emerald-600" /> Finance / CFO
        </h1>
        <p className="text-muted-foreground">Financial overview, expenses, and forecasting</p>
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-6">
        <TabsList className="w-full sm:w-auto flex-wrap h-auto gap-1 bg-muted p-1">
          <TabsTrigger value="overview" className="gap-2"><DollarSign className="size-4" /> Overview</TabsTrigger>
          <TabsTrigger value="dashboard" className="gap-2"><LayoutDashboard className="size-4" /> Dashboard</TabsTrigger>
          <TabsTrigger value="expenses" className="gap-2"><Receipt className="size-4" /> Expenses</TabsTrigger>
          <TabsTrigger value="forecasting" className="gap-2"><TrendingUp className="size-4" /> Forecasting</TabsTrigger>
        </TabsList>
        <TabsContent value="overview"><FinanceOverview /></TabsContent>
        <TabsContent value="dashboard"><Dashboard /></TabsContent>
        <TabsContent value="expenses"><Expenses /></TabsContent>
        <TabsContent value="forecasting"><Forecasting /></TabsContent>
      </Tabs>
    </div>
  );
}

export default AdminFinance;
