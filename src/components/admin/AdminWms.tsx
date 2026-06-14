'use client';

import {
  BarChart3, Grid3X3, ArrowRightLeft, ClipboardList, PackageCheck, Users,
} from 'lucide-react';
import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useUIStore, type AdminSection } from '@/stores/ui-store';
import { Bins } from './wms/Bins';
import { PackOrders } from './wms/PackOrders';
import { PickLists } from './wms/PickLists';
import { Staff } from './wms/Staff';
import { Transfers } from './wms/Transfers';
import { WmsOverview } from './wms/WmsOverview';

type WmsTab = 'overview' | 'bins' | 'transfers' | 'pick-lists' | 'pack-orders' | 'staff';

const TAB_CONFIG: Array<{
  value: WmsTab;
  label: string;
  icon: React.ElementType;
  adminSection: AdminSection;
}> = [
  { value: 'overview', label: 'Overview', icon: BarChart3, adminSection: 'wms' },
  { value: 'bins', label: 'Bins', icon: Grid3X3, adminSection: 'wms-bins' },
  { value: 'transfers', label: 'Transfers', icon: ArrowRightLeft, adminSection: 'wms-transfers' },
  { value: 'pick-lists', label: 'Pick Lists', icon: ClipboardList, adminSection: 'wms-pick-lists' },
  { value: 'pack-orders', label: 'Pack Orders', icon: PackageCheck, adminSection: 'wms-pack-orders' },
  { value: 'staff', label: 'Staff', icon: Users, adminSection: 'wms-staff' },
];

function sectionToTab(section: AdminSection): WmsTab {
  const match = TAB_CONFIG.find(t => t.adminSection === section);
  return match ? match.value : 'overview';
}

export function AdminWms() {
  const { adminSection, setAdminSection } = useUIStore();
  const activeTab = sectionToTab(adminSection);

  function handleTabChange(value: string) {
    const tab = value as WmsTab;
    const match = TAB_CONFIG.find(t => t.value === tab);
    if (match) setAdminSection(match.adminSection);
  }

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">WMS</h1>
        <p className="text-muted-foreground">Warehouse management — bins, transfers, picking, packing, and staff</p>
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

        <TabsContent value="overview" className="mt-4"><WmsOverview /></TabsContent>
        <TabsContent value="bins" className="mt-4"><Bins /></TabsContent>
        <TabsContent value="transfers" className="mt-4"><Transfers /></TabsContent>
        <TabsContent value="pick-lists" className="mt-4"><PickLists /></TabsContent>
        <TabsContent value="pack-orders" className="mt-4"><PackOrders /></TabsContent>
        <TabsContent value="staff" className="mt-4"><Staff /></TabsContent>
      </Tabs>
    </div>
  );
}

export default AdminWms;
