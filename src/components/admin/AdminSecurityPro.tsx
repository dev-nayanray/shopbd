'use client';

import {
  Shield,
  Key,
  AlertTriangle,
  Bot,
  Activity,
  Lock,
} from 'lucide-react';
import React from 'react';
import { useUIStore, type AdminSection } from '@/stores/ui-store';
import { BotProtectionTab } from './security-pro/BotProtectionTab';
import { FraudEventsTab } from './security-pro/FraudEventsTab';
import { FraudRulesTab } from './security-pro/FraudRulesTab';
import { SecurityProOverview } from './security-pro/SecurityProOverview';
import { SsoTab } from './security-pro/SsoTab';

interface TabConfig {
  id: AdminSection;
  label: string;
  icon: React.ElementType;
  description: string;
}

const SECURITY_TABS: TabConfig[] = [
  { id: 'security-pro', label: 'Overview', icon: Activity, description: 'Security overview' },
  { id: 'security-pro-sso', label: 'SSO', icon: Key, description: 'Single Sign-On' },
  { id: 'security-pro-fraud-rules', label: 'Fraud Rules', icon: Lock, description: 'Fraud detection rules' },
  { id: 'security-pro-fraud-events', label: 'Fraud Events', icon: AlertTriangle, description: 'Fraud monitoring' },
  { id: 'security-pro-bot-protection', label: 'Bot Protection', icon: Bot, description: 'Bot defense' },
];

function getTabFromSection(section: AdminSection): AdminSection {
  if (section === 'security-pro' || section.startsWith('security-pro-')) return section;
  return 'security-pro';
}

export function AdminSecurityPro() {
  const { adminSection, setAdminSection } = useUIStore();
  const activeTab = getTabFromSection(adminSection);

  const handleTabChange = (tabId: AdminSection) => {
    setAdminSection(tabId);
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'security-pro':
        return <SecurityProOverview />;
      case 'security-pro-sso':
        return <SsoTab />;
      case 'security-pro-fraud-rules':
        return <FraudRulesTab />;
      case 'security-pro-fraud-events':
        return <FraudEventsTab />;
      case 'security-pro-bot-protection':
        return <BotProtectionTab />;
      default:
        return <SecurityProOverview />;
    }
  };

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/30">
          <Shield className="size-5 text-emerald-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Security Pro</h1>
          <p className="text-sm text-muted-foreground">
            Advanced security: SSO, fraud detection, and bot protection
          </p>
        </div>
      </div>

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

      <div>{renderTabContent()}</div>
    </div>
  );
}

export default AdminSecurityPro;
