'use client';

import {
  Store,
  Puzzle,
  Download,
  Paintbrush,
  Activity,
} from 'lucide-react';
import React, { useState } from 'react';
import { useUIStore, type AdminSection } from '@/stores/ui-store';
import { InstalledTab } from './marketplace/InstalledTab';
import { MarketplaceOverview } from './marketplace/MarketplaceOverview';
import { PluginsTab } from './marketplace/PluginsTab';
import { ThemeMarketplaceTab } from './marketplace/ThemeMarketplaceTab';

type MarketplaceTab = 'overview' | 'plugins' | 'installed' | 'themes';

interface TabConfig {
  id: MarketplaceTab;
  section?: AdminSection;
  label: string;
  icon: React.ElementType;
}

const MARKETPLACE_TABS: TabConfig[] = [
  { id: 'overview', section: 'marketplace', label: 'Overview', icon: Activity },
  { id: 'plugins', section: 'marketplace-plugins', label: 'Plugins', icon: Puzzle },
  { id: 'installed', section: 'marketplace-installed', label: 'Installed', icon: Download },
  { id: 'themes', label: 'Themes', icon: Paintbrush },
];

const SECTION_TO_TAB: Record<string, MarketplaceTab> = {
  'marketplace': 'overview',
  'marketplace-plugins': 'plugins',
  'marketplace-installed': 'installed',
};

export function AdminMarketplace() {
  const { adminSection, setAdminSection } = useUIStore();
  const [localTab, setLocalTab] = useState<MarketplaceTab>('overview');

  const activeTab = SECTION_TO_TAB[adminSection] || localTab;

  const handleTabChange = (tab: MarketplaceTab) => {
    setLocalTab(tab);
    const tabConfig = MARKETPLACE_TABS.find((t) => t.id === tab);
    if (tabConfig?.section) {
      setAdminSection(tabConfig.section);
    }
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return <MarketplaceOverview />;
      case 'plugins':
        return <PluginsTab />;
      case 'installed':
        return <InstalledTab />;
      case 'themes':
        return <ThemeMarketplaceTab />;
      default:
        return <MarketplaceOverview />;
    }
  };

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/30">
          <Store className="size-5 text-emerald-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Marketplace</h1>
          <p className="text-sm text-muted-foreground">
            Browse and manage plugins and themes for your store
          </p>
        </div>
      </div>

      <div className="border-b">
        <nav className="flex gap-1 overflow-x-auto -mb-px" role="tablist">
          {MARKETPLACE_TABS.map((tab) => {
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

export default AdminMarketplace;
