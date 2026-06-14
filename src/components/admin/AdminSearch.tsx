'use client';

import {
  Search as SearchIcon, Settings, BarChart3, Activity,
} from 'lucide-react';
import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useUIStore, type AdminSection } from '@/stores/ui-store';
import { SearchAnalyticsTab } from './search/SearchAnalyticsTab';
import { SearchConfigTab } from './search/SearchConfigTab';
import { SearchOverview } from './search/SearchOverview';

type SearchTab = 'overview' | 'config' | 'analytics';

const TAB_CONFIG: Array<{
  value: SearchTab;
  label: string;
  icon: React.ElementType;
  adminSection: AdminSection;
}> = [
  { value: 'overview', label: 'Overview', icon: Activity, adminSection: 'search' },
  { value: 'config', label: 'Configuration', icon: Settings, adminSection: 'search-config' },
  { value: 'analytics', label: 'Analytics', icon: BarChart3, adminSection: 'search-analytics' },
];

function sectionToTab(section: AdminSection): SearchTab {
  const match = TAB_CONFIG.find((t) => t.adminSection === section);
  return match ? match.value : 'overview';
}

export function AdminSearch() {
  const { adminSection, setAdminSection } = useUIStore();
  const activeTab = sectionToTab(adminSection);

  function handleTabChange(value: string) {
    const tab = value as SearchTab;
    const match = TAB_CONFIG.find((t) => t.value === tab);
    if (match) setAdminSection(match.adminSection);
  }

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Search Management</h1>
        <p className="text-muted-foreground">Configure search engine and analyze search behavior</p>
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

        <TabsContent value="overview" className="mt-4"><SearchOverview /></TabsContent>
        <TabsContent value="config" className="mt-4"><SearchConfigTab /></TabsContent>
        <TabsContent value="analytics" className="mt-4"><SearchAnalyticsTab /></TabsContent>
      </Tabs>
    </div>
  );
}

export default AdminSearch;
