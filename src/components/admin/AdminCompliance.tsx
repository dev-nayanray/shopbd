'use client';

import { Shield, Scale, Cookie, Download, FileText, BarChart3 } from 'lucide-react';
import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useUIStore, type AdminSection } from '@/stores/ui-store';
import { ComplianceOverview } from './compliance/ComplianceOverview';
import { CookieTab } from './compliance/Cookie';
import { DataExport } from './compliance/DataExport';
import { GDPR } from './compliance/GDPR';
import { Policies } from './compliance/Policies';

type ComplianceTab = 'overview' | 'gdpr' | 'cookie' | 'data-export' | 'policies';

const TAB_CONFIG: Array<{ value: ComplianceTab; label: string; icon: React.ElementType; adminSection: AdminSection }> = [
  { value: 'overview', label: 'Overview', icon: BarChart3, adminSection: 'compliance' },
  { value: 'gdpr', label: 'GDPR', icon: Shield, adminSection: 'compliance-gdpr' },
  { value: 'cookie', label: 'Cookie', icon: Cookie, adminSection: 'compliance-cookie' },
  { value: 'data-export', label: 'Data Export', icon: Download, adminSection: 'compliance-data-export' },
  { value: 'policies', label: 'Policies', icon: FileText, adminSection: 'compliance-policies' },
];

function sectionToTab(section: AdminSection): ComplianceTab {
  const match = TAB_CONFIG.find((t) => t.adminSection === section);
  return match ? match.value : 'overview';
}

export function AdminCompliance() {
  const { adminSection, setAdminSection } = useUIStore();
  const activeTab = sectionToTab(adminSection);

  function handleTabChange(value: string) {
    const tab = value as ComplianceTab;
    const match = TAB_CONFIG.find((t) => t.value === tab);
    if (match) setAdminSection(match.adminSection);
  }

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2"><Scale className="size-6 text-emerald-600" /> Compliance</h1>
        <p className="text-muted-foreground">GDPR, cookie consent, data exports, and policy management</p>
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

        <TabsContent value="overview" className="mt-4"><ComplianceOverview /></TabsContent>
        <TabsContent value="gdpr" className="mt-4"><GDPR /></TabsContent>
        <TabsContent value="cookie" className="mt-4"><CookieTab /></TabsContent>
        <TabsContent value="data-export" className="mt-4"><DataExport /></TabsContent>
        <TabsContent value="policies" className="mt-4"><Policies /></TabsContent>
      </Tabs>
    </div>
  );
}

export default AdminCompliance;
