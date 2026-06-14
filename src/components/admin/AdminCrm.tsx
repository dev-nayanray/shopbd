'use client';

import {
  Users, TrendingUp, Phone, Mail, Calendar, CheckCircle2, Clock, Target, BarChart3, UserCheck,
} from 'lucide-react';
import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useUIStore, type AdminSection } from '@/stores/ui-store';
import { CrmActivities } from './crm/CrmActivities';
import { CrmContacts } from './crm/CrmContacts';
import { CrmDashboard } from './crm/CrmDashboard';
import { CrmOverview } from './crm/CrmOverview';
import { CrmPipeline } from './crm/CrmPipeline';
import { CrmSalesTeam } from './crm/CrmSalesTeam';
import { CrmTasks } from './crm/CrmTasks';

type CrmTab = 'overview' | 'dashboard' | 'contacts' | 'pipeline' | 'tasks' | 'activities' | 'sales-team';

const TAB_CONFIG: Array<{
  value: CrmTab;
  label: string;
  icon: React.ElementType;
  adminSection: AdminSection;
}> = [
  { value: 'overview', label: 'Overview', icon: BarChart3, adminSection: 'crm' },
  { value: 'dashboard', label: 'Dashboard', icon: TrendingUp, adminSection: 'crm-dashboard' },
  { value: 'contacts', label: 'Contacts', icon: Users, adminSection: 'crm-contacts' },
  { value: 'pipeline', label: 'Pipeline', icon: Target, adminSection: 'crm-pipeline' },
  { value: 'tasks', label: 'Tasks', icon: CheckCircle2, adminSection: 'crm-tasks' },
  { value: 'activities', label: 'Activities', icon: Clock, adminSection: 'crm-activities' },
  { value: 'sales-team', label: 'Sales Team', icon: UserCheck, adminSection: 'crm-sales-team' },
];

function sectionToTab(section: AdminSection): CrmTab {
  const match = TAB_CONFIG.find((t) => t.adminSection === section);
  return match ? match.value : 'overview';
}

export function AdminCrm() {
  const { adminSection, setAdminSection } = useUIStore();
  const activeTab = sectionToTab(adminSection);

  function handleTabChange(value: string) {
    const tab = value as CrmTab;
    const match = TAB_CONFIG.find((t) => t.value === tab);
    if (match) setAdminSection(match.adminSection);
  }

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">CRM</h1>
        <p className="text-muted-foreground">Manage contacts, pipeline, tasks and sales team</p>
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange}>
        <TabsList className="flex-wrap h-auto gap-1 bg-muted/50 p-1">
          {TAB_CONFIG.map((tab) => (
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

        <TabsContent value="overview" className="mt-4"><CrmOverview /></TabsContent>
        <TabsContent value="dashboard" className="mt-4"><CrmDashboard /></TabsContent>
        <TabsContent value="contacts" className="mt-4"><CrmContacts /></TabsContent>
        <TabsContent value="pipeline" className="mt-4"><CrmPipeline /></TabsContent>
        <TabsContent value="tasks" className="mt-4"><CrmTasks /></TabsContent>
        <TabsContent value="activities" className="mt-4"><CrmActivities /></TabsContent>
        <TabsContent value="sales-team" className="mt-4"><CrmSalesTeam /></TabsContent>
      </Tabs>
    </div>
  );
}

export default AdminCrm;
