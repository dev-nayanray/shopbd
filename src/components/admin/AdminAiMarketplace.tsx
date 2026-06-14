'use client';

import {
  Bot, BarChart3, Sparkles, Package,
} from 'lucide-react';
import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useUIStore, type AdminSection } from '@/stores/ui-store';
import { AiMarketOverview } from './ai-market/AiMarketOverview';
import { Browse } from './ai-market/Browse';
import { Installed } from './ai-market/Installed';
import { MyAgents } from './ai-market/MyAgents';

type AiMarketTab = 'overview' | 'browse' | 'installed' | 'my-agents';

const TAB_CONFIG: Array<{
  value: AiMarketTab;
  label: string;
  icon: React.ElementType;
  adminSection: AdminSection;
}> = [
  { value: 'overview', label: 'Overview', icon: BarChart3, adminSection: 'ai-marketplace' },
  { value: 'browse', label: 'Browse', icon: Bot, adminSection: 'ai-marketplace-browse' },
  { value: 'installed', label: 'Installed', icon: Package, adminSection: 'ai-marketplace-installed' },
  { value: 'my-agents', label: 'My Agents', icon: Sparkles, adminSection: 'ai-marketplace-my-agents' },
];

function sectionToTab(section: AdminSection): AiMarketTab {
  const match = TAB_CONFIG.find(t => t.adminSection === section);
  return match ? match.value : 'overview';
}

export function AdminAiMarketplace() {
  const { adminSection, setAdminSection } = useUIStore();
  const activeTab = sectionToTab(adminSection);

  function handleTabChange(value: string) {
    const tab = value as AiMarketTab;
    const match = TAB_CONFIG.find(t => t.value === tab);
    if (match) setAdminSection(match.adminSection);
  }

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">AI Agent Marketplace</h1>
        <p className="text-muted-foreground">Discover, install, and publish AI agents for your commerce platform</p>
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

        <TabsContent value="overview" className="mt-4"><AiMarketOverview /></TabsContent>
        <TabsContent value="browse" className="mt-4"><Browse /></TabsContent>
        <TabsContent value="installed" className="mt-4"><Installed /></TabsContent>
        <TabsContent value="my-agents" className="mt-4"><MyAgents /></TabsContent>
      </Tabs>
    </div>
  );
}

export default AdminAiMarketplace;
