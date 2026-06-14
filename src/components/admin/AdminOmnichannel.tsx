'use client';

import { Globe, Package, ShoppingCart, FileText, LayoutDashboard } from 'lucide-react';
import React from 'react';
import { useUIStore, type AdminSection } from '@/stores/ui-store';
import { ChannelsTab } from './omnichannel/ChannelsTab';
import { OmnichannelOverview } from './omnichannel/OmnichannelOverview';
import { OrderSyncTab } from './omnichannel/OrderSyncTab';
import { ProductSyncTab } from './omnichannel/ProductSyncTab';
import { SyncLogsTab } from './omnichannel/SyncLogsTab';

interface TabConfig { id: AdminSection; label: string; icon: React.ElementType; }

const OMNICHANNEL_TABS: TabConfig[] = [
  { id: 'omnichannel', label: 'Overview', icon: LayoutDashboard },
  { id: 'omnichannel-channels', label: 'Channels', icon: Globe },
  { id: 'omnichannel-product-sync', label: 'Product Sync', icon: Package },
  { id: 'omnichannel-order-sync', label: 'Order Sync', icon: ShoppingCart },
  { id: 'omnichannel-sync-logs', label: 'Sync Logs', icon: FileText },
];

function getTab(section: AdminSection): AdminSection {
  if (section === 'omnichannel' || section.startsWith('omnichannel-')) return section;
  return 'omnichannel';
}

export function AdminOmnichannel() {
  const { adminSection, setAdminSection } = useUIStore();
  const activeTab = getTab(adminSection);

  const renderContent = () => {
    switch (activeTab) {
      case 'omnichannel': return <OmnichannelOverview />;
      case 'omnichannel-channels': return <ChannelsTab />;
      case 'omnichannel-product-sync': return <ProductSyncTab />;
      case 'omnichannel-order-sync': return <OrderSyncTab />;
      case 'omnichannel-sync-logs': return <SyncLogsTab />;
      default: return <OmnichannelOverview />;
    }
  };

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/30">
          <Globe className="size-5 text-emerald-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Omnichannel</h1>
          <p className="text-sm text-muted-foreground">Manage channel integrations, product sync, and order synchronization</p>
        </div>
      </div>

      <div className="border-b">
        <nav className="flex gap-1 overflow-x-auto -mb-px" role="tablist">
          {OMNICHANNEL_TABS.map((tab) => {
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

export default AdminOmnichannel;
