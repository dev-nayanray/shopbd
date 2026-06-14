'use client';

import {
  Sparkles,
  FileText,
  Search,
  Tags,
  MessageSquare,
  TrendingUp,
} from 'lucide-react';
import React from 'react';
import { useUIStore, type AdminSection } from '@/stores/ui-store';
import { AiOverview } from './ai-tools/AiOverview';
import { AutoTags } from './ai-tools/AutoTags';
import { DescriptionGenerator } from './ai-tools/DescriptionGenerator';
import { ReviewAnalysis } from './ai-tools/ReviewAnalysis';
import { SalesForecast } from './ai-tools/SalesForecast';
import { SeoGenerator } from './ai-tools/SeoGenerator';

interface TabConfig {
  id: AdminSection;
  label: string;
  icon: React.ElementType;
  description: string;
}

const AI_TABS: TabConfig[] = [
  { id: 'ai', label: 'Overview', icon: Sparkles, description: 'AI tools overview' },
  { id: 'ai-description', label: 'Description Gen', icon: FileText, description: 'AI product descriptions' },
  { id: 'ai-seo', label: 'SEO Meta', icon: Search, description: 'SEO meta generation' },
  { id: 'ai-tags', label: 'Auto Tags', icon: Tags, description: 'Smart tag generation' },
  { id: 'ai-analysis', label: 'Review Analysis', icon: MessageSquare, description: 'Sentiment analysis' },
  { id: 'ai-forecast', label: 'Sales Forecast', icon: TrendingUp, description: 'Revenue predictions' },
];

function getTabFromSection(section: AdminSection): AdminSection {
  if (section === 'ai' || section.startsWith('ai-')) return section;
  return 'ai';
}

export function AdminAiTools() {
  const { adminSection, setAdminSection } = useUIStore();
  const activeTab = getTabFromSection(adminSection);

  const handleTabChange = (tabId: AdminSection) => {
    setAdminSection(tabId);
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'ai':
        return <AiOverview />;
      case 'ai-description':
        return <DescriptionGenerator />;
      case 'ai-seo':
        return <SeoGenerator />;
      case 'ai-tags':
        return <AutoTags />;
      case 'ai-analysis':
        return <ReviewAnalysis />;
      case 'ai-forecast':
        return <SalesForecast />;
      default:
        return <AiOverview />;
    }
  };

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-xl bg-amber-50 dark:bg-amber-950/30">
          <Sparkles className="size-5 text-amber-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">AI Tools</h1>
          <p className="text-sm text-muted-foreground">
            Leverage AI to enhance your store content and insights
          </p>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b">
        <nav className="flex gap-1 overflow-x-auto -mb-px" role="tablist">
          {AI_TABS.map((tab) => {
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

export default AdminAiTools;
