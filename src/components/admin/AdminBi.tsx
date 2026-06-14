'use client';

import {
  BarChart3, LayoutGrid, Target, Database, FileBarChart,
} from 'lucide-react';
import React from 'react';
import { useUIStore, type AdminSection } from '@/stores/ui-store';
import { BiOverview } from './bi/BiOverview';
import { Dashboards } from './bi/Dashboards';
import { Kpis } from './bi/Kpis';
import { Pipelines } from './bi/Pipelines';
import { Reports } from './bi/Reports';

interface TabConfig {
  id: AdminSection;
  label: string;
  icon: React.ElementType;
  description: string;
}

const BI_TABS: TabConfig[] = [
  { id: 'bi', label: 'Overview', icon: BarChart3, description: 'BI overview' },
  { id: 'bi-dashboards', label: 'Dashboards', icon: LayoutGrid, description: 'BI dashboards' },
  { id: 'bi-kpis', label: 'KPIs', icon: Target, description: 'KPI management' },
  { id: 'bi-pipelines', label: 'Pipelines', icon: Database, description: 'ETL pipelines' },
  { id: 'bi-reports', label: 'Reports', icon: FileBarChart, description: 'BI reports' },
];

function getTabFromSection(section: AdminSection): AdminSection {
  if (section === 'bi' || section.startsWith('bi-')) return section;
  return 'bi';
}

export function AdminBi() {
  const { adminSection, setAdminSection } = useUIStore();
  const activeTab = getTabFromSection(adminSection);

  const renderTabContent = () => {
    switch (activeTab) {
      case 'bi': return <BiOverview />;
      case 'bi-dashboards': return <Dashboards />;
      case 'bi-kpis': return <Kpis />;
      case 'bi-pipelines': return <Pipelines />;
      case 'bi-reports': return <Reports />;
      default: return <BiOverview />;
    }
  };

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/30">
          <BarChart3 className="size-5 text-emerald-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">BI Platform</h1>
          <p className="text-sm text-muted-foreground">Business intelligence dashboards, KPIs, data pipelines, and reports</p>
        </div>
      </div>

      <div className="border-b">
        <nav className="flex gap-1 overflow-x-auto -mb-px" role="tablist">
          {BI_TABS.map((tab) => {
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
                onClick={() => setAdminSection(tab.id)}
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

export default AdminBi;
