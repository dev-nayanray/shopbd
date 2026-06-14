'use client';

import {
  Layout,
  FileText,
  Image as ImageIcon,
  Sliders,
  Menu as MenuIcon,
  LayoutGrid,
} from 'lucide-react';
import React from 'react';
import { useUIStore, type AdminSection } from '@/stores/ui-store';
import { BannersTab } from './cms/BannersTab';
import { BlocksTab } from './cms/BlocksTab';
import { CmsOverview } from './cms/CmsOverview';
import { MenusTab } from './cms/MenusTab';
import { PagesTab } from './cms/PagesTab';
import { SlidersTab } from './cms/SlidersTab';

interface TabConfig {
  id: AdminSection;
  label: string;
  icon: React.ElementType;
  description: string;
}

const CMS_TABS: TabConfig[] = [
  { id: 'cms', label: 'Overview', icon: Layout, description: 'CMS overview and stats' },
  { id: 'cms-pages', label: 'Pages', icon: FileText, description: 'Page management' },
  { id: 'cms-banners', label: 'Banners', icon: ImageIcon, description: 'Banner management' },
  { id: 'cms-sliders', label: 'Sliders', icon: Sliders, description: 'Slider management' },
  { id: 'cms-menus', label: 'Menus', icon: MenuIcon, description: 'Menu builder' },
  { id: 'cms-blocks', label: 'Blocks', icon: LayoutGrid, description: 'Content blocks' },
];

function getTabFromSection(section: AdminSection): AdminSection {
  if (section === 'cms' || section.startsWith('cms-')) return section;
  return 'cms';
}

export function AdminCms() {
  const { adminSection, setAdminSection } = useUIStore();
  const activeTab = getTabFromSection(adminSection);

  const handleTabChange = (tabId: AdminSection) => {
    setAdminSection(tabId);
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'cms':
        return <CmsOverview />;
      case 'cms-pages':
        return <PagesTab />;
      case 'cms-banners':
        return <BannersTab />;
      case 'cms-sliders':
        return <SlidersTab />;
      case 'cms-menus':
        return <MenusTab />;
      case 'cms-blocks':
        return <BlocksTab />;
      default:
        return <CmsOverview />;
    }
  };

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/30">
          <Layout className="size-5 text-emerald-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">CMS</h1>
          <p className="text-sm text-muted-foreground">
            Manage pages, banners, sliders, menus, and content blocks
          </p>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b">
        <nav className="flex gap-1 overflow-x-auto -mb-px" role="tablist">
          {CMS_TABS.map((tab) => {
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

export default AdminCms;
