'use client';

import {
  CreditCard,
  BarChart3,
  ArrowRightLeft,
  Settings2,
  RotateCcw,
  Webhook,
  Receipt,
} from 'lucide-react';
import React from 'react';
import { useUIStore, type AdminSection } from '@/stores/ui-store';
import { AnalyticsTab } from './payments/AnalyticsTab';
import { GatewaysTab } from './payments/GatewaysTab';
import { RefundsTab } from './payments/RefundsTab';
import { SettlementTab } from './payments/SettlementTab';
import { TransactionsTab } from './payments/TransactionsTab';
import { WebhooksTab } from './payments/WebhooksTab';

interface TabConfig {
  id: AdminSection;
  label: string;
  icon: React.ElementType;
  description: string;
}

const PAYMENT_TABS: TabConfig[] = [
  { id: 'payments', label: 'Analytics', icon: BarChart3, description: 'Payment overview and analytics' },
  { id: 'payments-transactions', label: 'Transactions', icon: ArrowRightLeft, description: 'Transaction management' },
  { id: 'payments-gateways', label: 'Gateways', icon: Settings2, description: 'Gateway configuration' },
  { id: 'payments-refunds', label: 'Refunds', icon: RotateCcw, description: 'Refund management' },
  { id: 'payments-webhooks', label: 'Webhooks', icon: Webhook, description: 'Webhook management' },
  { id: 'payments-settlements', label: 'Settlements', icon: Receipt, description: 'Settlement reports' },
];

function getTabFromSection(section: AdminSection): AdminSection {
  if (section === 'payments' || section.startsWith('payments-')) return section;
  return 'payments';
}

export function AdminPayments() {
  const { adminSection, setAdminSection } = useUIStore();
  const activeTab = getTabFromSection(adminSection);

  const handleTabChange = (tabId: AdminSection) => {
    setAdminSection(tabId);
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'payments':
        return <AnalyticsTab />;
      case 'payments-transactions':
        return <TransactionsTab />;
      case 'payments-gateways':
        return <GatewaysTab />;
      case 'payments-refunds':
        return <RefundsTab />;
      case 'payments-webhooks':
        return <WebhooksTab />;
      case 'payments-settlements':
        return <SettlementTab />;
      default:
        return <AnalyticsTab />;
    }
  };

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/30">
          <CreditCard className="size-5 text-emerald-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Payments</h1>
          <p className="text-sm text-muted-foreground">
            Manage payment gateways, transactions, refunds, and settlements
          </p>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b">
        <nav className="flex gap-1 overflow-x-auto -mb-px" role="tablist">
          {PAYMENT_TABS.map((tab) => {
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

export default AdminPayments;
