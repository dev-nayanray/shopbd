'use client';

import {
  GitBranch, LayoutDashboard, Clock, Copy, Hammer,
} from 'lucide-react';
import React from 'react';
import { useUIStore, type AdminSection } from '@/stores/ui-store';
import { WorkflowBuilder } from './workflow/WorkflowBuilder';
import { WorkflowExecutions } from './workflow/WorkflowExecutions';
import { WorkflowList } from './workflow/WorkflowList';
import { WorkflowOverview } from './workflow/WorkflowOverview';
import { WorkflowTemplates } from './workflow/WorkflowTemplates';

interface TabConfig {
  id: AdminSection;
  label: string;
  icon: React.ElementType;
  description: string;
}

const WORKFLOW_TABS: TabConfig[] = [
  { id: 'workflow', label: 'Overview', icon: LayoutDashboard, description: 'Workflow overview' },
  { id: 'workflow-list', label: 'Workflows', icon: GitBranch, description: 'Workflow list' },
  { id: 'workflow-builder', label: 'Builder', icon: Hammer, description: 'Workflow builder' },
  { id: 'workflow-executions', label: 'Executions', icon: Clock, description: 'Execution history' },
  { id: 'workflow-templates', label: 'Templates', icon: Copy, description: 'Workflow templates' },
];

function getTabFromSection(section: AdminSection): AdminSection {
  if (section === 'workflow' || section.startsWith('workflow-')) return section;
  return 'workflow';
}

export function AdminWorkflow() {
  const { adminSection, setAdminSection } = useUIStore();
  const activeTab = getTabFromSection(adminSection);

  const renderTabContent = () => {
    switch (activeTab) {
      case 'workflow': return <WorkflowOverview />;
      case 'workflow-list': return <WorkflowList />;
      case 'workflow-builder': return <WorkflowBuilder />;
      case 'workflow-executions': return <WorkflowExecutions />;
      case 'workflow-templates': return <WorkflowTemplates />;
      default: return <WorkflowOverview />;
    }
  };

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/30">
          <GitBranch className="size-5 text-emerald-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Workflow Automation</h1>
          <p className="text-sm text-muted-foreground">Design, execute, and monitor automated business workflows</p>
        </div>
      </div>

      <div className="border-b">
        <nav className="flex gap-1 overflow-x-auto -mb-px" role="tablist">
          {WORKFLOW_TABS.map((tab) => {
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

export default AdminWorkflow;
