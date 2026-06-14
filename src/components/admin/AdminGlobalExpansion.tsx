'use client';

import { Globe, MapPin, Languages as LanguagesIcon, CreditCard, BarChart3 } from 'lucide-react';
import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useUIStore, type AdminSection } from '@/stores/ui-store';
import { GlobalExpansionOverview } from './global-expansion/GlobalExpansionOverview';
import { LanguagesTab } from './global-expansion/Languages';
import { Payments } from './global-expansion/Payments';
import { Regions } from './global-expansion/Regions';

type GlobalTab = 'overview' | 'regions' | 'languages' | 'payments';

const TAB_CONFIG: Array<{ value: GlobalTab; label: string; icon: React.ElementType; adminSection: AdminSection }> = [
  { value: 'overview', label: 'Overview', icon: BarChart3, adminSection: 'global-expansion' },
  { value: 'regions', label: 'Regions', icon: MapPin, adminSection: 'global-expansion-regions' },
  { value: 'languages', label: 'Languages', icon: LanguagesIcon, adminSection: 'global-expansion-languages' },
  { value: 'payments', label: 'Payments', icon: CreditCard, adminSection: 'global-expansion-payments' },
];

function sectionToTab(section: AdminSection): GlobalTab {
  const match = TAB_CONFIG.find((t) => t.adminSection === section);
  return match ? match.value : 'overview';
}

export function AdminGlobalExpansion() {
  const { adminSection, setAdminSection } = useUIStore();
  const activeTab = sectionToTab(adminSection);

  function handleTabChange(value: string) {
    const tab = value as GlobalTab;
    const match = TAB_CONFIG.find((t) => t.value === tab);
    if (match) setAdminSection(match.adminSection);
  }

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2"><Globe className="size-6 text-emerald-600" /> Global Expansion</h1>
        <p className="text-muted-foreground">Manage regions, languages, and regional payment methods</p>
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

        <TabsContent value="overview" className="mt-4"><GlobalExpansionOverview /></TabsContent>
        <TabsContent value="regions" className="mt-4"><Regions /></TabsContent>
        <TabsContent value="languages" className="mt-4"><LanguagesTab /></TabsContent>
        <TabsContent value="payments" className="mt-4"><Payments /></TabsContent>
      </Tabs>
    </div>
  );
}

export default AdminGlobalExpansion;
