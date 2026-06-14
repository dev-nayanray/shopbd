'use client';

import { Monitor, Receipt, Clock, Settings, LayoutDashboard } from 'lucide-react';
import React from 'react';
import { useUIStore, type AdminSection } from '@/stores/ui-store';
import { PosOverview } from './pos/PosOverview';
import { SessionsTab } from './pos/SessionsTab';
import { SettingsTab } from './pos/SettingsTab';
import { TerminalsTab } from './pos/TerminalsTab';
import { TransactionsTab } from './pos/TransactionsTab';

interface TabConfig { id: AdminSection; label: string; icon: React.ElementType; }

const POS_TABS: TabConfig[] = [
  { id: 'pos', label: 'Overview', icon: LayoutDashboard },
  { id: 'pos-terminals', label: 'Terminals', icon: Monitor },
  { id: 'pos-sessions', label: 'Sessions', icon: Clock },
  { id: 'pos-transactions', label: 'Transactions', icon: Receipt },
  { id: 'pos-settings', label: 'Settings', icon: Settings },
];

function getTab(section: AdminSection): AdminSection {
  if (section === 'pos' || section.startsWith('pos-')) return section;
  return 'pos';
}

export function AdminPos() {
  const { adminSection, setAdminSection } = useUIStore();
  const activeTab = getTab(adminSection);

  const renderContent = () => {
    switch (activeTab) {
      case 'pos': return <PosOverview />;
      case 'pos-terminals': return <TerminalsTab />;
      case 'pos-sessions': return <SessionsTab />;
      case 'pos-transactions': return <TransactionsTab />;
      case 'pos-settings': return <SettingsTab />;
      default: return <PosOverview />;
    }
  };

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/30">
          <Monitor className="size-5 text-emerald-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">POS System</h1>
          <p className="text-sm text-muted-foreground">Manage terminals, sessions, transactions, and settings</p>
        </div>
      </div>

      <div className="border-b">
        <nav className="flex gap-1 overflow-x-auto -mb-px" role="tablist">
          {POS_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button key={tab.id} role="tab" aria-selected={isActive}
                className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 whitespace-nowrap transition-colors rounded-t-lg ${
                  isActive ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20'
                    : 'border-transparent text-muted-foreground hover:text-foreground hover:border-muted-foreground/30'
                }`}
                onClick={() => setAdminSection(tab.id)}>
                <tab.icon className="size-4" />
                <span className="hidden sm:inline">{tab.label}</span>
                <span className="sm:hidden">{tab.label.slice(0, 3)}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div>{renderContent()}</div>
    </div>
  );
}

export default AdminPos;
