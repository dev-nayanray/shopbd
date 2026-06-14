'use client';

import { Headphones, Ticket, Clock, BookOpen, Bot, BarChart3 } from 'lucide-react';
import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useUIStore, type AdminSection } from '@/stores/ui-store';
import { AIAgent } from './support-ops/AIAgent';
import { Knowledge } from './support-ops/Knowledge';
import { SLA } from './support-ops/SLA';
import { SupportOpsOverview } from './support-ops/SupportOpsOverview';
import { Tickets } from './support-ops/Tickets';

type SupportOpsTab = 'overview' | 'tickets' | 'sla' | 'knowledge' | 'ai-agent';

const TAB_CONFIG: Array<{ value: SupportOpsTab; label: string; icon: React.ElementType; adminSection: AdminSection }> = [
  { value: 'overview', label: 'Overview', icon: BarChart3, adminSection: 'support-ops' },
  { value: 'tickets', label: 'Tickets', icon: Ticket, adminSection: 'support-ops-tickets' },
  { value: 'sla', label: 'SLA', icon: Clock, adminSection: 'support-ops-sla' },
  { value: 'knowledge', label: 'Knowledge', icon: BookOpen, adminSection: 'support-ops-knowledge' },
  { value: 'ai-agent', label: 'AI Agent', icon: Bot, adminSection: 'support-ops-ai-agent' },
];

function sectionToTab(section: AdminSection): SupportOpsTab {
  const match = TAB_CONFIG.find((t) => t.adminSection === section);
  return match ? match.value : 'overview';
}

export function AdminSupportOps() {
  const { adminSection, setAdminSection } = useUIStore();
  const activeTab = sectionToTab(adminSection);

  function handleTabChange(value: string) {
    const tab = value as SupportOpsTab;
    const match = TAB_CONFIG.find((t) => t.value === tab);
    if (match) setAdminSection(match.adminSection);
  }

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2"><Headphones className="size-6 text-emerald-600" /> Support Ops</h1>
        <p className="text-muted-foreground">Manage tickets, SLA, knowledge base, and AI agents</p>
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

        <TabsContent value="overview" className="mt-4"><SupportOpsOverview /></TabsContent>
        <TabsContent value="tickets" className="mt-4"><Tickets /></TabsContent>
        <TabsContent value="sla" className="mt-4"><SLA /></TabsContent>
        <TabsContent value="knowledge" className="mt-4"><Knowledge /></TabsContent>
        <TabsContent value="ai-agent" className="mt-4"><AIAgent /></TabsContent>
      </Tabs>
    </div>
  );
}

export default AdminSupportOps;
