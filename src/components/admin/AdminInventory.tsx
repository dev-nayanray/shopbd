'use client';

import {
  Warehouse as WarehouseIcon,
  FileText,
  Sliders,
  ClipboardList,
  AlertTriangle,
  LayoutDashboard,
} from 'lucide-react';
import React from 'react';
import { AdjustmentsTab } from '@/components/admin/inventory/AdjustmentsTab';
import { AlertsTab } from '@/components/admin/inventory/AlertsTab';
import { InventoryDashboard } from '@/components/admin/inventory/InventoryDashboard';
import { PurchaseOrdersTab } from '@/components/admin/inventory/PurchaseOrdersTab';
import { StockLogsTab } from '@/components/admin/inventory/StockLogsTab';
import { WarehousesTab } from '@/components/admin/inventory/WarehousesTab';
import { useUIStore } from '@/stores/ui-store';

const TABS = [
  { id: 'inventory', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'inventory-warehouses', label: 'Warehouses', icon: WarehouseIcon },
  { id: 'inventory-logs', label: 'Stock Logs', icon: FileText },
  { id: 'inventory-adjustments', label: 'Adjustments', icon: Sliders },
  { id: 'inventory-purchase-orders', label: 'Purchase Orders', icon: ClipboardList },
  { id: 'inventory-alerts', label: 'Alerts', icon: AlertTriangle },
] as const;

export function AdminInventory() {
  const { adminSection, setAdminSection } = useUIStore();

  // Determine the active tab from adminSection
  const activeTab = TABS.find((tab) => tab.id === adminSection) ? adminSection : 'inventory';

  function handleTabChange(tabId: string) {
    setAdminSection(tabId as typeof adminSection);
  }

  function handleDashboardNavigate(section: string) {
    setAdminSection(section as typeof adminSection);
  }

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-emerald-700 dark:text-emerald-400">Inventory</h1>
        <p className="text-muted-foreground">Manage warehouses, stock levels, and purchase orders</p>
      </div>

      {/* Tab Navigation */}
      <div className="border-b">
        <nav className="flex gap-1 overflow-x-auto -mb-px" aria-label="Inventory sections">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => handleTabChange(tab.id)}
                className={`
                  flex items-center gap-2 px-4 py-2.5 text-sm font-medium whitespace-nowrap
                  border-b-2 transition-colors shrink-0
                  ${isActive
                    ? 'border-emerald-500 text-emerald-700 dark:text-emerald-400'
                    : 'border-transparent text-muted-foreground hover:text-foreground hover:border-muted-foreground/30'
                  }
                `}
                aria-selected={isActive}
                role="tab"
              >
                <tab.icon className="size-4" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      <div>
        {activeTab === 'inventory' && (
          <InventoryDashboard onNavigate={handleDashboardNavigate} />
        )}
        {activeTab === 'inventory-warehouses' && (
          <WarehousesTab />
        )}
        {activeTab === 'inventory-logs' && (
          <StockLogsTab />
        )}
        {activeTab === 'inventory-adjustments' && (
          <AdjustmentsTab />
        )}
        {activeTab === 'inventory-purchase-orders' && (
          <PurchaseOrdersTab />
        )}
        {activeTab === 'inventory-alerts' && (
          <AlertsTab />
        )}
      </div>
    </div>
  );
}

export default AdminInventory;
