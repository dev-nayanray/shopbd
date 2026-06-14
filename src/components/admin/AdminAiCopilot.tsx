'use client';

import { Bot, MessageSquare, Lightbulb, BarChart3 } from 'lucide-react';
import React, { useState } from 'react';
import { useUIStore } from '@/stores/ui-store';
import { AiCopilotOverview } from './ai-copilot/AiCopilotOverview';
import { ChatInterface } from './ai-copilot/ChatInterface';
import { InsightsPanel } from './ai-copilot/InsightsPanel';

type CopilotTab = 'overview' | 'chat' | 'insights';

interface TabConfig {
  id: CopilotTab;
  label: string;
  icon: React.ElementType;
}

const COPILOT_TABS: TabConfig[] = [
  { id: 'overview', label: 'Overview', icon: BarChart3 },
  { id: 'chat', label: 'Chat', icon: MessageSquare },
  { id: 'insights', label: 'Insights', icon: Lightbulb },
];

export function AdminAiCopilot() {
  const { adminSection } = useUIStore();
  const [activeTab, setActiveTab] = useState<CopilotTab>('chat');

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview': return <AiCopilotOverview />;
      case 'chat': return <ChatInterface />;
      case 'insights': return <InsightsPanel />;
      default: return <ChatInterface />;
    }
  };

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/30">
          <Bot className="size-5 text-emerald-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">AI Copilot</h1>
          <p className="text-sm text-muted-foreground">Your AI-powered business intelligence assistant</p>
        </div>
      </div>

      <div className="border-b">
        <nav className="flex gap-1 overflow-x-auto -mb-px" role="tablist">
          {COPILOT_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={isActive}
                className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 whitespace-nowrap transition-colors rounded-t-lg ${
                  isActive
                    ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20'
                    : 'border-transparent text-muted-foreground hover:text-foreground hover:border-muted-foreground/30'
                }`}
                onClick={() => setActiveTab(tab.id)}
              >
                <tab.icon className="size-4" />
                <span className="hidden sm:inline">{tab.label}</span>
                <span className="sm:hidden">{tab.label.slice(0, 3)}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div>{renderTabContent()}</div>
    </div>
  );
}

export default AdminAiCopilot;
