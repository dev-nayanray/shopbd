'use client';

import {
  Headphones,
  Ticket,
  HelpCircle,
  BookOpen,
  MessageCircle,
} from 'lucide-react';
import React from 'react';
import { useUIStore, type AdminSection } from '@/stores/ui-store';
import { FaqTab } from './support/FaqTab';
import { KnowledgeBaseTab } from './support/KnowledgeBaseTab';
import { LiveChatTab } from './support/LiveChatTab';
import { SupportOverview } from './support/SupportOverview';
import { TicketsTab } from './support/TicketsTab';

interface TabConfig {
  id: AdminSection;
  label: string;
  icon: React.ElementType;
  description: string;
}

const SUPPORT_TABS: TabConfig[] = [
  { id: 'support', label: 'Overview', icon: Headphones, description: 'Support overview' },
  { id: 'support-tickets', label: 'Tickets', icon: Ticket, description: 'Ticket management' },
  { id: 'support-faq', label: 'FAQ', icon: HelpCircle, description: 'FAQ management' },
  { id: 'support-knowledge-base', label: 'Knowledge Base', icon: BookOpen, description: 'KB management' },
  { id: 'support-chat', label: 'Live Chat', icon: MessageCircle, description: 'Live chat management' },
];

function getTabFromSection(section: AdminSection): AdminSection {
  if (section === 'support' || section.startsWith('support-')) return section;
  return 'support';
}

export function AdminSupport() {
  const { adminSection, setAdminSection } = useUIStore();
  const activeTab = getTabFromSection(adminSection);

  const handleTabChange = (tabId: AdminSection) => {
    setAdminSection(tabId);
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'support':
        return <SupportOverview />;
      case 'support-tickets':
        return <TicketsTab />;
      case 'support-faq':
        return <FaqTab />;
      case 'support-knowledge-base':
        return <KnowledgeBaseTab />;
      case 'support-chat':
        return <LiveChatTab />;
      default:
        return <SupportOverview />;
    }
  };

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/30">
          <Headphones className="size-5 text-emerald-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Support</h1>
          <p className="text-sm text-muted-foreground">
            Manage tickets, FAQ, knowledge base, and live chat
          </p>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b">
        <nav className="flex gap-1 overflow-x-auto -mb-px" role="tablist">
          {SUPPORT_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={isActive}
                className={`
                  flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 whitespace-nowrap
                  transition-colors rounded-t-lg
                  ${
                    isActive
                      ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20'
                      : 'border-transparent text-muted-foreground hover:text-foreground hover:border-muted-foreground/30'
                  }
                `}
                onClick={() => handleTabChange(tab.id)}
              >
                <tab.icon className="size-4" />
                <span className="hidden sm:inline">{tab.label}</span>
                <span className="sm:hidden">{tab.label.slice(0, 3)}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      <div>{renderTabContent()}</div>
    </div>
  );
}

export default AdminSupport;
