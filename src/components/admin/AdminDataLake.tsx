'use client';

import {
  Database, BarChart3, Activity, ArrowRightLeft, Users,
} from 'lucide-react';
import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useUIStore, type AdminSection } from '@/stores/ui-store';
import { CDP } from './data-lake/CDP';
import { DataLakeOverview } from './data-lake/DataLakeOverview';
import { ETL } from './data-lake/ETL';
import { Events } from './data-lake/Events';
import { Warehouse } from './data-lake/Warehouse';

type DataLakeTab = 'overview' | 'events' | 'warehouse' | 'cdp' | 'etl';

const TAB_CONFIG: Array<{
  value: DataLakeTab;
  label: string;
  icon: React.ElementType;
  adminSection: AdminSection;
}> = [
  { value: 'overview', label: 'Overview', icon: BarChart3, adminSection: 'data-lake' },
  { value: 'events', label: 'Events', icon: Activity, adminSection: 'data-lake-events' },
  { value: 'warehouse', label: 'Warehouse', icon: Database, adminSection: 'data-lake-warehouse' },
  { value: 'cdp', label: 'CDP', icon: Users, adminSection: 'data-lake-cdp' },
  { value: 'etl', label: 'ETL', icon: ArrowRightLeft, adminSection: 'data-lake-etl' },
];

function sectionToTab(section: AdminSection): DataLakeTab {
  const match = TAB_CONFIG.find(t => t.adminSection === section);
  return match ? match.value : 'overview';
}

export function AdminDataLake() {
  const { adminSection, setAdminSection } = useUIStore();
  const activeTab = sectionToTab(adminSection);

  function handleTabChange(value: string) {
    const tab = value as DataLakeTab;
    const match = TAB_CONFIG.find(t => t.value === tab);
    if (match) setAdminSection(match.adminSection);
  }

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Data Lake</h1>
        <p className="text-muted-foreground">Unified data platform for event streaming, warehousing, and customer profiles</p>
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

        <TabsContent value="overview" className="mt-4"><DataLakeOverview /></TabsContent>
        <TabsContent value="events" className="mt-4"><Events /></TabsContent>
        <TabsContent value="warehouse" className="mt-4"><Warehouse /></TabsContent>
        <TabsContent value="cdp" className="mt-4"><CDP /></TabsContent>
        <TabsContent value="etl" className="mt-4"><ETL /></TabsContent>
      </Tabs>
    </div>
  );
}

export default AdminDataLake;
