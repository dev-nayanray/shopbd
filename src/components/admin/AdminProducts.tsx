'use client';

import { Package, Plus, FolderTree, Building2 } from 'lucide-react';
import React, { useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { useUIStore, type AdminSection } from '@/stores/ui-store';
import { ProductAddForm } from './products/ProductAddForm';
import { ProductsAllTable } from './products/ProductsAllTable';
import { ProductsBrands } from './products/ProductsBrands';
import { ProductsCategories } from './products/ProductsCategories';

interface TabConfig {
  id: AdminSection;
  label: string;
  icon: React.ReactNode;
}

const TABS: TabConfig[] = [
  { id: 'products-all', label: 'All Products', icon: <Package className="size-4" /> },
  { id: 'products-add', label: 'Add Product', icon: <Plus className="size-4" /> },
  { id: 'products-categories', label: 'Categories', icon: <FolderTree className="size-4" /> },
  { id: 'products-brands', label: 'Brands', icon: <Building2 className="size-4" /> },
];

export function AdminProducts() {
  const { adminSection, setAdminSection } = useUIStore();

  // Normalize the active section - 'products' defaults to 'products-all'
  const activeTab = useMemo<AdminSection>(() => {
    if (adminSection === 'products') return 'products-all';
    if (adminSection.startsWith('products-')) return adminSection;
    return 'products-all';
  }, [adminSection]);

  const renderContent = () => {
    switch (activeTab) {
      case 'products-all':
        return <ProductsAllTable />;
      case 'products-add':
        return <ProductAddForm />;
      case 'products-categories':
        return <ProductsCategories />;
      case 'products-brands':
        return <ProductsBrands />;
      default:
        return <ProductsAllTable />;
    }
  };

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Products</h1>
          <p className="text-muted-foreground">Manage your product catalog, categories, and brands</p>
        </div>
        <Button
          className="bg-emerald-600 hover:bg-emerald-700 text-white"
          onClick={() => setAdminSection('products-add')}
        >
          <Plus className="mr-2 size-4" />
          Add Product
        </Button>
      </div>

      {/* Tab Navigation */}
      <div className="border-b">
        <nav className="flex gap-1 -mb-px overflow-x-auto" role="tablist">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setAdminSection(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? 'border-emerald-600 text-emerald-600 dark:border-emerald-400 dark:text-emerald-400'
                  : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div role="tabpanel">
        {renderContent()}
      </div>
    </div>
  );
}

export default AdminProducts;
