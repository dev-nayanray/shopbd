'use client';

import {
  Users, BarChart3, TrendingUp, UserCheck, CalendarDays, Clock, DollarSign, Building2, Star,
} from 'lucide-react';
import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useUIStore, type AdminSection } from '@/stores/ui-store';
import { HrmAttendance } from './hrm/HrmAttendance';
import { HrmDashboard } from './hrm/HrmDashboard';
import { HrmDepartments } from './hrm/HrmDepartments';
import { HrmEmployees } from './hrm/HrmEmployees';
import { HrmLeave } from './hrm/HrmLeave';
import { HrmOverview } from './hrm/HrmOverview';
import { HrmPayroll } from './hrm/HrmPayroll';
import { HrmPerformance } from './hrm/HrmPerformance';

type HrmTab = 'overview' | 'dashboard' | 'employees' | 'attendance' | 'leave' | 'payroll' | 'departments' | 'performance';

const TAB_CONFIG: Array<{
  value: HrmTab;
  label: string;
  icon: React.ElementType;
  adminSection: AdminSection;
}> = [
  { value: 'overview', label: 'Overview', icon: BarChart3, adminSection: 'hrm' },
  { value: 'dashboard', label: 'Dashboard', icon: TrendingUp, adminSection: 'hrm-dashboard' },
  { value: 'employees', label: 'Employees', icon: Users, adminSection: 'hrm-employees' },
  { value: 'attendance', label: 'Attendance', icon: Clock, adminSection: 'hrm-attendance' },
  { value: 'leave', label: 'Leave', icon: CalendarDays, adminSection: 'hrm-leave' },
  { value: 'payroll', label: 'Payroll', icon: DollarSign, adminSection: 'hrm-payroll' },
  { value: 'departments', label: 'Departments', icon: Building2, adminSection: 'hrm-departments' },
  { value: 'performance', label: 'Performance', icon: Star, adminSection: 'hrm-performance' },
];

function sectionToTab(section: AdminSection): HrmTab {
  const match = TAB_CONFIG.find((t) => t.adminSection === section);
  return match ? match.value : 'overview';
}

export function AdminHrm() {
  const { adminSection, setAdminSection } = useUIStore();
  const activeTab = sectionToTab(adminSection);

  function handleTabChange(value: string) {
    const tab = value as HrmTab;
    const match = TAB_CONFIG.find((t) => t.value === tab);
    if (match) setAdminSection(match.adminSection);
  }

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">HRM</h1>
        <p className="text-muted-foreground">Manage employees, attendance, leave, payroll, and performance</p>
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

        <TabsContent value="overview" className="mt-4"><HrmOverview /></TabsContent>
        <TabsContent value="dashboard" className="mt-4"><HrmDashboard /></TabsContent>
        <TabsContent value="employees" className="mt-4"><HrmEmployees /></TabsContent>
        <TabsContent value="attendance" className="mt-4"><HrmAttendance /></TabsContent>
        <TabsContent value="leave" className="mt-4"><HrmLeave /></TabsContent>
        <TabsContent value="payroll" className="mt-4"><HrmPayroll /></TabsContent>
        <TabsContent value="departments" className="mt-4"><HrmDepartments /></TabsContent>
        <TabsContent value="performance" className="mt-4"><HrmPerformance /></TabsContent>
      </Tabs>
    </div>
  );
}

export default AdminHrm;
