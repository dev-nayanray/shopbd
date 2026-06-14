'use client';

import { BarChart3, DollarSign, Package, Users, Store, FileBarChart } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { useUIStore } from '@/stores/ui-store';
import AnalyticsDashboard from './analytics/AnalyticsDashboard';
import CustomerReports from './analytics/CustomerReports';
import CustomReports from './analytics/CustomReports';
import ProductReports from './analytics/ProductReports';
import RevenueReports from './analytics/RevenueReports';
import VendorReports from './analytics/VendorReports';
import type { KPIData, RevenueDataPoint } from './analytics/types';

type AnalyticsTab = 'dashboard' | 'revenue' | 'products' | 'customers' | 'vendors' | 'custom';

const TAB_MAP: Record<string, AnalyticsTab> = {
  analytics: 'dashboard',
};

export function AdminAnalytics() {
  const { adminSection, setAdminSection } = useUIStore();
  const [loading, setLoading] = useState(true);
  const [kpiData, setKpiData] = useState<KPIData | null>(null);
  const [revenueTrend, setRevenueTrend] = useState<RevenueDataPoint[]>([]);

  // Determine active tab from adminSection
  const getActiveTab = (): AnalyticsTab => {
    if (adminSection === 'analytics') return 'dashboard';
    return TAB_MAP[adminSection] || 'dashboard';
  };

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch('/api/admin/dashboard');
        if (res.ok) {
          const json = await res.json();
          const stats = json.stats || {};
          setKpiData({
            revenue: stats.totalRevenue || 0,
            revenueChange: 12.5,
            orders: stats.totalOrders || 0,
            ordersChange: 8.3,
            avgOrderValue: stats.totalOrders > 0 ? Math.round(stats.totalRevenue / stats.totalOrders) : 0,
            aovChange: 5.2,
            conversionRate: 8.0,
            conversionChange: 1.5,
            visitors: stats.totalCustomers ? stats.totalCustomers * 10 : 1500,
            visitorsChange: 15.2,
            bounceRate: 42.5,
            bounceChange: -3.1,
          });

          const monthlySales = json.monthlySales || [];
          setRevenueTrend(monthlySales.map((m: { month: string; revenue: number; orders: number }) => ({
            period: m.month,
            revenue: m.revenue,
            orders: m.orders,
            previousRevenue: Math.round(m.revenue * 0.85),
          })));
        }
      } catch (error) {
        console.error('Failed to fetch analytics data:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const handleTabChange = (tab: string) => {
    const tabValue = tab as AnalyticsTab;
    if (tabValue === 'dashboard') {
      setAdminSection('analytics');
    }
  };

  if (loading) {
    return (
      <div className="p-4 lg:p-6 space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-[100px]" />
          ))}
        </div>
        <Skeleton className="h-[350px]" />
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
        <p className="text-muted-foreground">Insights and metrics about your store performance.</p>
      </div>

      <Tabs value={getActiveTab()} onValueChange={handleTabChange}>
        <TabsList className="flex flex-wrap h-auto gap-1">
          <TabsTrigger value="dashboard" className="gap-2">
            <BarChart3 className="h-4 w-4" /> Dashboard
          </TabsTrigger>
          <TabsTrigger value="revenue" className="gap-2">
            <DollarSign className="h-4 w-4" /> Revenue
          </TabsTrigger>
          <TabsTrigger value="products" className="gap-2">
            <Package className="h-4 w-4" /> Products
          </TabsTrigger>
          <TabsTrigger value="customers" className="gap-2">
            <Users className="h-4 w-4" /> Customers
          </TabsTrigger>
          <TabsTrigger value="vendors" className="gap-2">
            <Store className="h-4 w-4" /> Vendors
          </TabsTrigger>
          <TabsTrigger value="custom" className="gap-2">
            <FileBarChart className="h-4 w-4" /> Custom
          </TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard" className="mt-6">
          <AnalyticsDashboard kpiData={kpiData} revenueTrend={revenueTrend} loading={false} />
        </TabsContent>
        <TabsContent value="revenue" className="mt-6">
          <RevenueReports />
        </TabsContent>
        <TabsContent value="products" className="mt-6">
          <ProductReports />
        </TabsContent>
        <TabsContent value="customers" className="mt-6">
          <CustomerReports />
        </TabsContent>
        <TabsContent value="vendors" className="mt-6">
          <VendorReports />
        </TabsContent>
        <TabsContent value="custom" className="mt-6">
          <CustomReports />
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default AdminAnalytics;
