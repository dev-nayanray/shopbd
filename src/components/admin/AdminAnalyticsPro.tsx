'use client';

import {
  BarChart3,
  TrendingUp,
  Users,
  DollarSign,
  Filter,
  UserCheck,
  Activity,
} from 'lucide-react';
import React from 'react';
import { useUIStore, type AdminSection } from '@/stores/ui-store';
import { AnalyticsOverview } from './analytics-pro/AnalyticsOverview';
import { ClvTab } from './analytics-pro/ClvTab';
import { CohortTab } from './analytics-pro/CohortTab';
import { FunnelsTab } from './analytics-pro/FunnelsTab';
import { RetentionTab } from './analytics-pro/RetentionTab';
import { RevenueTab } from './analytics-pro/RevenueTab';

interface TabConfig {
  id: AdminSection;
  label: string;
  icon: React.ElementType;
  description: string;
}

const ANALYTICS_TABS: TabConfig[] = [
  { id: 'analytics-pro', label: 'Overview', icon: Activity, description: 'Analytics overview' },
  { id: 'analytics-revenue', label: 'Revenue', icon: DollarSign, description: 'Revenue analytics' },
  { id: 'analytics-cohort', label: 'Cohorts', icon: Users, description: 'Cohort analysis' },
  { id: 'analytics-funnels', label: 'Funnels', icon: Filter, description: 'Conversion funnels' },
  { id: 'analytics-clv', label: 'CLV', icon: TrendingUp, description: 'Customer Lifetime Value' },
  { id: 'analytics-retention', label: 'Retention', icon: UserCheck, description: 'Retention analytics' },
];

function getTabFromSection(section: AdminSection): AdminSection {
  if (section === 'analytics-pro' || section.startsWith('analytics-')) return section;
  return 'analytics-pro';
}

export function AdminAnalyticsPro() {
  const { adminSection, setAdminSection } = useUIStore();
  const activeTab = getTabFromSection(adminSection);

  const handleTabChange = (tabId: AdminSection) => {
    setAdminSection(tabId);
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'analytics-pro':
        return <AnalyticsOverview />;
      case 'analytics-revenue':
        return <RevenueTab />;
      case 'analytics-cohort':
        return <CohortTab />;
      case 'analytics-funnels':
        return <FunnelsTab />;
      case 'analytics-clv':
        return <ClvTab />;
      case 'analytics-retention':
        return <RetentionTab />;
      default:
        return <AnalyticsOverview />;
    }
  };

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/30">
          <BarChart3 className="size-5 text-emerald-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Analytics Pro</h1>
          <p className="text-sm text-muted-foreground">
            Deep insights into revenue, cohorts, funnels, CLV, and retention
          </p>
        </div>
      </div>

      <div className="border-b">
        <nav className="flex gap-1 overflow-x-auto -mb-px" role="tablist">
          {ANALYTICS_TABS.map((tab) => {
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

export default AdminAnalyticsPro;
