'use client';

import {
  Shield, BarChart3, AlertTriangle, Fingerprint, Monitor, Globe,
} from 'lucide-react';
import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useUIStore, type AdminSection } from '@/stores/ui-store';
import { SecurityCenterOverview } from './security-center/SecurityCenterOverview';
import { SecurityDashboardTab } from './security-center/SecurityDashboardTab';
import { SecurityDevices } from './security-center/SecurityDevices';
import { SecurityRiskScores } from './security-center/SecurityRiskScores';
import { SecuritySessions } from './security-center/SecuritySessions';
import { SecurityThreats } from './security-center/SecurityThreats';

type SecurityTab = 'overview' | 'dashboard' | 'threats' | 'risk-scores' | 'devices' | 'sessions';

const TAB_CONFIG: Array<{
  value: SecurityTab;
  label: string;
  icon: React.ElementType;
  adminSection: AdminSection;
}> = [
  { value: 'overview', label: 'Overview', icon: BarChart3, adminSection: 'security-center' },
  { value: 'dashboard', label: 'Dashboard', icon: Shield, adminSection: 'security-center-dashboard' },
  { value: 'threats', label: 'Threats', icon: AlertTriangle, adminSection: 'security-center-threats' },
  { value: 'risk-scores', label: 'Risk Scores', icon: Fingerprint, adminSection: 'security-center-risk-scores' },
  { value: 'devices', label: 'Devices', icon: Monitor, adminSection: 'security-center-devices' },
  { value: 'sessions', label: 'Sessions', icon: Globe, adminSection: 'security-center-sessions' },
];

function sectionToTab(section: AdminSection): SecurityTab {
  const match = TAB_CONFIG.find((t) => t.adminSection === section);
  return match ? match.value : 'overview';
}

export function AdminSecurityCenter() {
  const { adminSection, setAdminSection } = useUIStore();
  const activeTab = sectionToTab(adminSection);

  function handleTabChange(value: string) {
    const tab = value as SecurityTab;
    const match = TAB_CONFIG.find((t) => t.value === tab);
    if (match) setAdminSection(match.adminSection);
  }

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Security Center</h1>
        <p className="text-muted-foreground">Monitor threats, manage devices, and assess user risk</p>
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

        <TabsContent value="overview" className="mt-4"><SecurityCenterOverview /></TabsContent>
        <TabsContent value="dashboard" className="mt-4"><SecurityDashboardTab /></TabsContent>
        <TabsContent value="threats" className="mt-4"><SecurityThreats /></TabsContent>
        <TabsContent value="risk-scores" className="mt-4"><SecurityRiskScores /></TabsContent>
        <TabsContent value="devices" className="mt-4"><SecurityDevices /></TabsContent>
        <TabsContent value="sessions" className="mt-4"><SecuritySessions /></TabsContent>
      </Tabs>
    </div>
  );
}

export default AdminSecurityCenter;
