'use client';

import {
  Globe,
  DollarSign,
  Languages,
  Receipt,
  MapPin,
  Activity,
} from 'lucide-react';
import React from 'react';
import { useUIStore, type AdminSection } from '@/stores/ui-store';
import { CurrenciesTab } from './global-commerce/CurrenciesTab';
import { GeoPricingTab } from './global-commerce/GeoPricingTab';
import { GlobalCommerceOverview } from './global-commerce/GlobalCommerceOverview';
import { LanguagesTab } from './global-commerce/LanguagesTab';
import { TaxRulesTab } from './global-commerce/TaxRulesTab';

interface TabConfig {
  id: AdminSection;
  label: string;
  icon: React.ElementType;
  description: string;
}

const COMMERCE_TABS: TabConfig[] = [
  { id: 'global-commerce', label: 'Overview', icon: Activity, description: 'Global commerce overview' },
  { id: 'global-currencies', label: 'Currencies', icon: DollarSign, description: 'Currency management' },
  { id: 'global-languages', label: 'Languages', icon: Languages, description: 'Language management' },
  { id: 'global-tax-rules', label: 'Tax Rules', icon: Receipt, description: 'Tax engine' },
  { id: 'global-geo-pricing', label: 'Geo Pricing', icon: MapPin, description: 'Geographic pricing' },
];

function getTabFromSection(section: AdminSection): AdminSection {
  if (section === 'global-commerce' || section.startsWith('global-')) return section;
  return 'global-commerce';
}

export function AdminGlobalCommerce() {
  const { adminSection, setAdminSection } = useUIStore();
  const activeTab = getTabFromSection(adminSection);

  const handleTabChange = (tabId: AdminSection) => {
    setAdminSection(tabId);
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'global-commerce':
        return <GlobalCommerceOverview />;
      case 'global-currencies':
        return <CurrenciesTab />;
      case 'global-languages':
        return <LanguagesTab />;
      case 'global-tax-rules':
        return <TaxRulesTab />;
      case 'global-geo-pricing':
        return <GeoPricingTab />;
      default:
        return <GlobalCommerceOverview />;
    }
  };

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/30">
          <Globe className="size-5 text-emerald-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Global Commerce</h1>
          <p className="text-sm text-muted-foreground">
            Manage currencies, languages, tax rules and geo pricing
          </p>
        </div>
      </div>

      <div className="border-b">
        <nav className="flex gap-1 overflow-x-auto -mb-px" role="tablist">
          {COMMERCE_TABS.map((tab) => {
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

export default AdminGlobalCommerce;
