'use client';

import { Wand2 } from 'lucide-react';
import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useUIStore } from '@/stores/ui-store';
import { ImportCenter } from './onboarding/Import';
import { OnboardingOverview } from './onboarding/OnboardingOverview';
import { Templates } from './onboarding/Templates';
import { Wizard } from './onboarding/Wizard';

const SECTION_TAB: Record<string, string> = {
  'onboarding': 'overview',
  'onboarding-wizard': 'wizard',
  'onboarding-import': 'import',
  'onboarding-templates': 'templates',
};

export function AdminOnboarding() {
  const { adminSection, setAdminSection } = useUIStore();
  const activeTab = SECTION_TAB[adminSection] || 'overview';

  const handleTabChange = (val: string) => {
    const reverseMap: Record<string, string> = {
      overview: 'onboarding', wizard: 'onboarding-wizard',
      import: 'onboarding-import', templates: 'onboarding-templates',
    };
    if (reverseMap[val]) setAdminSection(reverseMap[val] as any);
  };

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-100 dark:bg-emerald-950/30">
          <Wand2 className="size-5 text-emerald-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Onboarding</h1>
          <p className="text-sm text-muted-foreground">Setup wizard, data import & store templates</p>
        </div>
      </div>
      <Tabs value={activeTab} onValueChange={handleTabChange}>
        <TabsList className="flex-wrap">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="wizard">Setup Wizard</TabsTrigger>
          <TabsTrigger value="import">Import Center</TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="mt-4"><OnboardingOverview /></TabsContent>
        <TabsContent value="wizard" className="mt-4"><Wizard /></TabsContent>
        <TabsContent value="import" className="mt-4"><ImportCenter /></TabsContent>
        <TabsContent value="templates" className="mt-4"><Templates /></TabsContent>
      </Tabs>
    </div>
  );
}

export default AdminOnboarding;
