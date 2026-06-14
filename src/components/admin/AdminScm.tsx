'use client';

import {
  Truck, BarChart3, Package, TrendingUp, FileText,
} from 'lucide-react';
import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useUIStore, type AdminSection } from '@/stores/ui-store';
import { Forecast } from './scm/Forecast';
import { Procurement } from './scm/Procurement';
import { Products } from './scm/Products';
import { ScmOverview } from './scm/ScmOverview';
import { Suppliers } from './scm/Suppliers';

type ScmTab = 'overview' | 'suppliers' | 'products' | 'forecast' | 'procurement';

const TAB_CONFIG: Array<{
  value: ScmTab;
  label: string;
  icon: React.ElementType;
  adminSection: AdminSection;
}> = [
  { value: 'overview', label: 'Overview', icon: BarChart3, adminSection: 'scm' },
  { value: 'suppliers', label: 'Suppliers', icon: Truck, adminSection: 'scm-suppliers' },
  { value: 'products', label: 'Products', icon: Package, adminSection: 'scm-products' },
  { value: 'forecast', label: 'Forecast', icon: TrendingUp, adminSection: 'scm-forecast' },
  { value: 'procurement', label: 'Procurement', icon: FileText, adminSection: 'scm-procurement' },
];

function sectionToTab(section: AdminSection): ScmTab {
  const match = TAB_CONFIG.find(t => t.adminSection === section);
  return match ? match.value : 'overview';
}

export function AdminScm() {
  const { adminSection, setAdminSection } = useUIStore();
  const activeTab = sectionToTab(adminSection);

  function handleTabChange(value: string) {
    const tab = value as ScmTab;
    const match = TAB_CONFIG.find(t => t.value === tab);
    if (match) setAdminSection(match.adminSection);
  }

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Supply Chain</h1>
        <p className="text-muted-foreground">Manage suppliers, demand forecasting, and procurement</p>
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange}>
        <TabsList className="flex-wrap h-auto gap-1 bg-muted/50 p-1">
          {TAB_CONFIG.map(tab => (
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

        <TabsContent value="overview" className="mt-4"><ScmOverview /></TabsContent>
        <TabsContent value="suppliers" className="mt-4"><Suppliers /></TabsContent>
        <TabsContent value="products" className="mt-4"><Products /></TabsContent>
        <TabsContent value="forecast" className="mt-4"><Forecast /></TabsContent>
        <TabsContent value="procurement" className="mt-4"><Procurement /></TabsContent>
      </Tabs>
    </div>
  );
}

export default AdminScm;
