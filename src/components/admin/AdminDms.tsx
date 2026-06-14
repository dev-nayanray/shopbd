'use client';

import {
  FolderOpen, FileText, ShieldCheck, Clock, BarChart3,
} from 'lucide-react';
import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useUIStore, type AdminSection } from '@/stores/ui-store';
import { DmsApprovals } from './dms/DmsApprovals';
import { DmsFiles } from './dms/DmsFiles';
import { DmsFolders } from './dms/DmsFolders';
import { DmsOverview } from './dms/DmsOverview';
import { DmsRecent } from './dms/DmsRecent';

type DmsTab = 'overview' | 'folders' | 'files' | 'approvals' | 'recent';

const TAB_CONFIG: Array<{
  value: DmsTab;
  label: string;
  icon: React.ElementType;
  adminSection: AdminSection;
}> = [
  { value: 'overview', label: 'Overview', icon: BarChart3, adminSection: 'dms' },
  { value: 'folders', label: 'Folders', icon: FolderOpen, adminSection: 'dms-folders' },
  { value: 'files', label: 'Files', icon: FileText, adminSection: 'dms-files' },
  { value: 'approvals', label: 'Approvals', icon: ShieldCheck, adminSection: 'dms-approvals' },
  { value: 'recent', label: 'Recent', icon: Clock, adminSection: 'dms-recent' },
];

function sectionToTab(section: AdminSection): DmsTab {
  const match = TAB_CONFIG.find((t) => t.adminSection === section);
  return match ? match.value : 'overview';
}

export function AdminDms() {
  const { adminSection, setAdminSection } = useUIStore();
  const activeTab = sectionToTab(adminSection);

  function handleTabChange(value: string) {
    const tab = value as DmsTab;
    const match = TAB_CONFIG.find((t) => t.value === tab);
    if (match) setAdminSection(match.adminSection);
  }

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Document Management</h1>
        <p className="text-muted-foreground">Manage folders, files, approvals, and document workflows</p>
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

        <TabsContent value="overview" className="mt-4"><DmsOverview /></TabsContent>
        <TabsContent value="folders" className="mt-4"><DmsFolders /></TabsContent>
        <TabsContent value="files" className="mt-4"><DmsFiles /></TabsContent>
        <TabsContent value="approvals" className="mt-4"><DmsApprovals /></TabsContent>
        <TabsContent value="recent" className="mt-4"><DmsRecent /></TabsContent>
      </Tabs>
    </div>
  );
}

export default AdminDms;
