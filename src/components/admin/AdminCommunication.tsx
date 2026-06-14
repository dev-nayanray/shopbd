'use client';

import {
  Hash, MessageSquare, Video, Megaphone, BarChart3,
} from 'lucide-react';
import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useUIStore, type AdminSection } from '@/stores/ui-store';
import { CommsAnnouncements } from './comms/CommsAnnouncements';
import { CommsChannels } from './comms/CommsChannels';
import { CommsMeetings } from './comms/CommsMeetings';
import { CommsMessages } from './comms/CommsMessages';
import { CommsOverview } from './comms/CommsOverview';

type CommsTab = 'overview' | 'channels' | 'messages' | 'meetings' | 'announcements';

const TAB_CONFIG: Array<{
  value: CommsTab;
  label: string;
  icon: React.ElementType;
  adminSection: AdminSection;
}> = [
  { value: 'overview', label: 'Overview', icon: BarChart3, adminSection: 'communication' },
  { value: 'channels', label: 'Channels', icon: Hash, adminSection: 'comms-channels' },
  { value: 'messages', label: 'Messages', icon: MessageSquare, adminSection: 'comms-messages' },
  { value: 'meetings', label: 'Meetings', icon: Video, adminSection: 'comms-meetings' },
  { value: 'announcements', label: 'Announcements', icon: Megaphone, adminSection: 'comms-announcements' },
];

function sectionToTab(section: AdminSection): CommsTab {
  const match = TAB_CONFIG.find((t) => t.adminSection === section);
  return match ? match.value : 'overview';
}

export function AdminCommunication() {
  const { adminSection, setAdminSection } = useUIStore();
  const activeTab = sectionToTab(adminSection);

  function handleTabChange(value: string) {
    const tab = value as CommsTab;
    const match = TAB_CONFIG.find((t) => t.value === tab);
    if (match) setAdminSection(match.adminSection);
  }

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Communication Hub</h1>
        <p className="text-muted-foreground">Manage channels, messages, meetings, and announcements</p>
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

        <TabsContent value="overview" className="mt-4"><CommsOverview /></TabsContent>
        <TabsContent value="channels" className="mt-4"><CommsChannels /></TabsContent>
        <TabsContent value="messages" className="mt-4"><CommsMessages /></TabsContent>
        <TabsContent value="meetings" className="mt-4"><CommsMeetings /></TabsContent>
        <TabsContent value="announcements" className="mt-4"><CommsAnnouncements /></TabsContent>
      </Tabs>
    </div>
  );
}

export default AdminCommunication;
