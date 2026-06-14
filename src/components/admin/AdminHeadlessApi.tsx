'use client';

import {
  Code2,
  Key,
  Webhook,
  BookOpen,
  Activity,
} from 'lucide-react';
import React, { useState } from 'react';
import { useUIStore, type AdminSection } from '@/stores/ui-store';
import { ApiKeysTab } from './headless-api/ApiKeysTab';
import { GraphqlTab } from './headless-api/GraphqlTab';
import { HeadlessApiOverview } from './headless-api/HeadlessApiOverview';
import { RestDocsTab } from './headless-api/RestDocsTab';
import { WebhooksTab } from './headless-api/WebhooksTab';

type HeadlessTab = 'overview' | 'api-keys' | 'webhooks' | 'rest-docs' | 'graphql';

interface TabConfig {
  id: HeadlessTab;
  section?: AdminSection;
  label: string;
  icon: React.ElementType;
}

const HEADLESS_TABS: TabConfig[] = [
  { id: 'overview', section: 'headless-api', label: 'Overview', icon: Activity },
  { id: 'api-keys', section: 'headless-api-keys', label: 'API Keys', icon: Key },
  { id: 'webhooks', section: 'headless-webhooks', label: 'Webhooks', icon: Webhook },
  { id: 'rest-docs', label: 'REST Docs', icon: BookOpen },
  { id: 'graphql', label: 'GraphQL', icon: Code2 },
];

const SECTION_TO_TAB: Record<string, HeadlessTab> = {
  'headless-api': 'overview',
  'headless-api-keys': 'api-keys',
  'headless-webhooks': 'webhooks',
};

export function AdminHeadlessApi() {
  const { adminSection, setAdminSection } = useUIStore();
  const [localTab, setLocalTab] = useState<HeadlessTab>('overview');

  // Determine active tab from adminSection or local state
  const activeTab = SECTION_TO_TAB[adminSection] || localTab;

  const handleTabChange = (tab: HeadlessTab) => {
    setLocalTab(tab);
    const tabConfig = HEADLESS_TABS.find((t) => t.id === tab);
    if (tabConfig?.section) {
      setAdminSection(tabConfig.section);
    }
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return <HeadlessApiOverview />;
      case 'api-keys':
        return <ApiKeysTab />;
      case 'webhooks':
        return <WebhooksTab />;
      case 'rest-docs':
        return <RestDocsTab />;
      case 'graphql':
        return <GraphqlTab />;
      default:
        return <HeadlessApiOverview />;
    }
  };

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/30">
          <Code2 className="size-5 text-emerald-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Headless API</h1>
          <p className="text-sm text-muted-foreground">
            Manage API keys, webhooks, and explore documentation
          </p>
        </div>
      </div>

      <div className="border-b">
        <nav className="flex gap-1 overflow-x-auto -mb-px" role="tablist">
          {HEADLESS_TABS.map((tab) => {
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

      <div>{renderTabContent()}</div>
    </div>
  );
}

export default AdminHeadlessApi;
