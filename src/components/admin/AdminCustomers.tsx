'use client';

import {
  FolderOpen,
  Gift,
  ShoppingCart,
  Target,
  TrendingUp,
  Trophy,
  Users,
} from 'lucide-react';
import React, { useState, useCallback } from 'react';
import { CustomerAnalytics } from '@/components/admin/customers/CustomerAnalytics';
import { CustomerGroups } from '@/components/admin/customers/CustomerGroups';
import { CustomerList } from '@/components/admin/customers/CustomerList';
import { CustomerProfile } from '@/components/admin/customers/CustomerProfile';
import { LoyaltyProgram } from '@/components/admin/customers/LoyaltyProgram';
import { PurchaseHistory } from '@/components/admin/customers/PurchaseHistory';
import { Referrals } from '@/components/admin/customers/Referrals';
import { Segmentation } from '@/components/admin/customers/Segmentation';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useUIStore } from '@/stores/ui-store';

type TabValue = 'customers' | 'groups' | 'purchases' | 'segments' | 'loyalty' | 'referrals' | 'analytics';

export function AdminCustomers() {
  const { setAdminSection } = useUIStore();
  const [activeTab, setActiveTab] = useState<TabValue>('customers');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleSelectCustomer = useCallback((id: string) => {
    setSelectedCustomerId(id);
  }, []);

  const handleBackFromProfile = useCallback(() => {
    setSelectedCustomerId(null);
  }, []);

  const handleRefresh = useCallback(() => {
    setRefreshKey((k) => k + 1);
  }, []);

  const handleTabChange = useCallback((value: string) => {
    setActiveTab(value as TabValue);
    setSelectedCustomerId(null);
    if (value !== 'customers') {
      setAdminSection(`customers-${value}` as 'customers');
    } else {
      setAdminSection('customers');
    }
  }, [setAdminSection]);

  if (selectedCustomerId) {
    return (
      <div className="p-4 lg:p-6">
        <CustomerProfile
          customerId={selectedCustomerId}
          onBack={handleBackFromProfile}
          onRefresh={handleRefresh}
        />
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Customers</h1>
        <p className="text-muted-foreground">
          Manage your customer base, groups, loyalty programs, and analytics
        </p>
      </div>

      {/* Main Tabs */}
      <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
        <TabsList className="w-full flex flex-wrap h-auto gap-1 bg-transparent p-0 border-b rounded-none">
          <TabsTrigger
            value="customers"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-emerald-500 data-[state=active]:bg-transparent data-[state=active]:shadow-none px-4 py-2.5 text-sm"
          >
            <Users className="size-4 mr-1.5" />
            <span className="hidden sm:inline">Customer List</span>
            <span className="sm:hidden">List</span>
          </TabsTrigger>
          <TabsTrigger
            value="groups"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-emerald-500 data-[state=active]:bg-transparent data-[state=active]:shadow-none px-4 py-2.5 text-sm"
          >
            <FolderOpen className="size-4 mr-1.5" />
            <span className="hidden sm:inline">Groups</span>
            <span className="sm:hidden">Groups</span>
          </TabsTrigger>
          <TabsTrigger
            value="purchases"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-emerald-500 data-[state=active]:bg-transparent data-[state=active]:shadow-none px-4 py-2.5 text-sm"
          >
            <ShoppingCart className="size-4 mr-1.5" />
            <span className="hidden sm:inline">Purchase History</span>
            <span className="sm:hidden">Purchases</span>
          </TabsTrigger>
          <TabsTrigger
            value="segments"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-emerald-500 data-[state=active]:bg-transparent data-[state=active]:shadow-none px-4 py-2.5 text-sm"
          >
            <Target className="size-4 mr-1.5" />
            <span className="hidden sm:inline">Segmentation</span>
            <span className="sm:hidden">Segments</span>
          </TabsTrigger>
          <TabsTrigger
            value="loyalty"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-emerald-500 data-[state=active]:bg-transparent data-[state=active]:shadow-none px-4 py-2.5 text-sm"
          >
            <Trophy className="size-4 mr-1.5" />
            <span className="hidden sm:inline">Loyalty</span>
            <span className="sm:hidden">Loyalty</span>
          </TabsTrigger>
          <TabsTrigger
            value="referrals"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-emerald-500 data-[state=active]:bg-transparent data-[state=active]:shadow-none px-4 py-2.5 text-sm"
          >
            <Gift className="size-4 mr-1.5" />
            <span className="hidden sm:inline">Referrals</span>
            <span className="sm:hidden">Referrals</span>
          </TabsTrigger>
          <TabsTrigger
            value="analytics"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-emerald-500 data-[state=active]:bg-transparent data-[state=active]:shadow-none px-4 py-2.5 text-sm"
          >
            <TrendingUp className="size-4 mr-1.5" />
            <span className="hidden sm:inline">Analytics</span>
            <span className="sm:hidden">Analytics</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="customers" className="mt-6">
          <CustomerList onSelectCustomer={handleSelectCustomer} onRefresh={refreshKey} />
        </TabsContent>

        <TabsContent value="groups" className="mt-6">
          <CustomerGroups />
        </TabsContent>

        <TabsContent value="purchases" className="mt-6">
          <PurchaseHistory />
        </TabsContent>

        <TabsContent value="segments" className="mt-6">
          <Segmentation />
        </TabsContent>

        <TabsContent value="loyalty" className="mt-6">
          <LoyaltyProgram />
        </TabsContent>

        <TabsContent value="referrals" className="mt-6">
          <Referrals />
        </TabsContent>

        <TabsContent value="analytics" className="mt-6">
          <CustomerAnalytics />
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default AdminCustomers;
