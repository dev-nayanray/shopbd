'use client';

import {
  Shield,
  FileText,
  AlertTriangle,
  Monitor,
} from 'lucide-react';
import React from 'react';
import { useUIStore, type AdminSection } from '@/stores/ui-store';
import { AuditLogsTab } from './security/AuditLogsTab';
import { LoginMonitorTab } from './security/LoginMonitorTab';
import { SecurityEventsTab } from './security/SecurityEventsTab';
import { SecurityOverview } from './security/SecurityOverview';

interface TabConfig {
  id: AdminSection;
  label: string;
  icon: React.ElementType;
  description: string;
}

const SECURITY_TABS: TabConfig[] = [
  { id: 'security', label: 'Overview', icon: Shield, description: 'Security overview' },
  { id: 'security-audit', label: 'Audit Logs', icon: FileText, description: 'Audit trail' },
  { id: 'security-events', label: 'Events', icon: AlertTriangle, description: 'Event monitoring' },
  { id: 'security-login-monitor', label: 'Login Monitor', icon: Monitor, description: 'Login tracking' },
];

function getTabFromSection(section: AdminSection): AdminSection {
  if (section === 'security' || section.startsWith('security-')) return section;
  return 'security';
}

export function AdminSecurity() {
  const { adminSection, setAdminSection } = useUIStore();
  const activeTab = getTabFromSection(adminSection);

  const handleTabChange = (tabId: AdminSection) => {
    setAdminSection(tabId);
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'security':
        return <SecurityOverview />;
      case 'security-audit':
        return <AuditLogsTab />;
      case 'security-events':
        return <SecurityEventsTab />;
      case 'security-login-monitor':
        return <LoginMonitorTab />;
      default:
        return <SecurityOverview />;
    }
  };

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/30">
          <Shield className="size-5 text-emerald-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Security</h1>
          <p className="text-sm text-muted-foreground">
            Monitor security events, audit logs, and login activity
          </p>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b">
        <nav className="flex gap-1 overflow-x-auto -mb-px" role="tablist">
          {SECURITY_TABS.map((tab) => {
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

export default AdminSecurity;
