'use client';

import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  ShoppingCart,
  Package,
  BarChart3,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { formatPriceShort } from '@/lib/utils-ecommerce';
import { useAuthStore } from '@/stores/auth-store';

const PIE_COLORS = ['#f59e0b', '#10b981', '#8b5cf6', '#ef4444', '#06b6d4', '#f97316', '#ec4899', '#14b8a6'];

interface AnalyticsData {
  overview: {
    totalProducts: number;
    totalSales: number;
    totalRevenue: number;
    completedRevenue: number;
    vendorEarnings: number;
    commissionRate: number;
    totalOrders: number;
    activeProducts: number;
  };
  topProducts: Array<{
    productId: string;
    name: string;
    sold: number;
    revenue: number;
  }>;
  monthlyEarnings: Array<{
    month: string;
    earnings: number;
    orders: number;
  }>;
  ordersByStatus: Record<string, number>;
}

function ChartSkeleton() {
  return (
    <Card>
      <CardHeader>
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-3 w-60" />
      </CardHeader>
      <CardContent>
        <Skeleton className="h-[300px] w-full" />
      </CardContent>
    </Card>
  );
}

export function VendorAnalytics() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuthStore();
  const vendorId = user?.vendorProfile?.id;

  useEffect(() => {
    async function fetchData() {
      if (!vendorId) return;
      try {
        const res = await fetch(`/api/vendors/${vendorId}/analytics`);
        if (res.ok) {
          const json = await res.json();
          setAnalytics(json.data);
        }
      } catch (error) {
        console.error('Failed to fetch analytics:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [vendorId]);

  if (loading) {
    return (
      <div className="p-4 lg:p-6 space-y-6">
        <div>
          <Skeleton className="h-8 w-48 mb-1" />
          <Skeleton className="h-4 w-72" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <ChartSkeleton />
          <ChartSkeleton />
        </div>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="flex flex-1 items-center justify-center p-8">
        <div className="text-center">
          <h2 className="mb-2 text-xl font-semibold">Failed to load analytics</h2>
          <p className="text-muted-foreground">Please try refreshing the page.</p>
        </div>
      </div>
    );
  }

  const { overview, topProducts, monthlyEarnings, ordersByStatus } = analytics;

  const orderStatusBreakdown = Object.entries(ordersByStatus).map(([status, count]) => ({
    status,
    count,
  }));

  const avgOrderValue = overview.totalOrders > 0
    ? Math.round(overview.totalRevenue / overview.totalOrders)
    : 0;

  const performanceMetrics = [
    {
      title: 'Total Revenue',
      value: formatPriceShort(overview.totalRevenue),
      icon: DollarSign,
      bgLight: 'bg-amber-50 dark:bg-amber-950/30',
      textColor: 'text-amber-600',
    },
    {
      title: 'Vendor Earnings',
      value: formatPriceShort(overview.vendorEarnings),
      icon: TrendingUp,
      bgLight: 'bg-emerald-50 dark:bg-emerald-950/30',
      textColor: 'text-emerald-600',
    },
    {
      title: 'Total Sales',
      value: overview.totalSales.toLocaleString(),
      icon: ShoppingCart,
      bgLight: 'bg-teal-50 dark:bg-teal-950/30',
      textColor: 'text-teal-600',
    },
    {
      title: 'Avg. Order Value',
      value: formatPriceShort(avgOrderValue),
      icon: BarChart3,
      bgLight: 'bg-orange-50 dark:bg-orange-950/30',
      textColor: 'text-orange-600',
    },
  ];

  const maxRevenue = topProducts.length > 0
    ? Math.max(...topProducts.map((p) => p.revenue))
    : 1;

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
        <p className="text-muted-foreground">
          Detailed insights into your store&apos;s performance.
        </p>
      </div>

      {/* Performance Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {performanceMetrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <Card key={metric.title}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">{metric.title}</p>
                    <p className="text-2xl font-bold">{metric.value}</p>
                  </div>
                  <div className={`flex size-12 items-center justify-center rounded-xl ${metric.bgLight}`}>
                    <Icon className={`size-6 ${metric.textColor}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Revenue Over Time */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Revenue Over Time</CardTitle>
          <CardDescription>Monthly revenue and earnings trend (last 12 months)</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyEarnings}>
                <defs>
                  <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="earningsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="month" className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis
                  className="text-xs"
                  tick={{ fill: 'hsl(var(--muted-foreground))' }}
                  tickFormatter={(v: number) => `৳${(v / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                  formatter={(value: number, name: string) => [
                    formatPriceShort(value),
                    name === 'earnings' ? 'Earnings' : 'Revenue',
                  ]}
                />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="earnings"
                  stroke="#10b981"
                  strokeWidth={2}
                  fill="url(#earningsGrad)"
                  name="Earnings"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Two Column: Orders by Status + Top Products */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Orders by Status Pie Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Orders by Status</CardTitle>
            <CardDescription>Distribution of your orders by current status</CardDescription>
          </CardHeader>
          <CardContent>
            {orderStatusBreakdown.length === 0 ? (
              <div className="py-12 text-center text-sm text-muted-foreground">
                No order data yet
              </div>
            ) : (
              <>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={orderStatusBreakdown}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        dataKey="count"
                        nameKey="status"
                        strokeWidth={2}
                        stroke="hsl(var(--background))"
                        label={({ status, count }: { status: string; count: number }) => `${status}: ${count}`}
                      >
                        {orderStatusBreakdown.map((_entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={PIE_COLORS[index % PIE_COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'hsl(var(--card))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px',
                          fontSize: '12px',
                        }}
                        formatter={(value: number, name: string) => [value, name.charAt(0).toUpperCase() + name.slice(1)]}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-2 gap-2 mt-4">
                  {orderStatusBreakdown.map((item, index) => (
                    <div key={item.status} className="flex items-center gap-2 text-sm p-2 rounded-lg bg-muted/50">
                      <div
                        className="size-3 rounded-full"
                        style={{ backgroundColor: PIE_COLORS[index % PIE_COLORS.length] }}
                      />
                      <span className="capitalize text-muted-foreground">{item.status}</span>
                      <span className="ml-auto font-semibold">{item.count}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Top Products Bar Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Top Products by Revenue</CardTitle>
            <CardDescription>Revenue breakdown for your best sellers</CardDescription>
          </CardHeader>
          <CardContent>
            {topProducts.length === 0 ? (
              <div className="py-12 text-center text-sm text-muted-foreground">
                No sales data yet
              </div>
            ) : (
              <>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={topProducts.slice(0, 8)}
                      layout="vertical"
                      margin={{ left: 20 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis
                        type="number"
                        className="text-xs"
                        tick={{ fill: 'hsl(var(--muted-foreground))' }}
                        tickFormatter={(v: number) => `৳${(v / 1000).toFixed(0)}k`}
                      />
                      <YAxis
                        type="category"
                        dataKey="name"
                        className="text-xs"
                        tick={{ fill: 'hsl(var(--muted-foreground))' }}
                        width={100}
                        tickFormatter={(value: string) => value.length > 12 ? value.slice(0, 12) + '...' : value}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'hsl(var(--card))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px',
                          fontSize: '12px',
                        }}
                        formatter={(value: number) => [formatPriceShort(value), 'Revenue']}
                      />
                      <Bar dataKey="revenue" fill="#f59e0b" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* Product breakdown list */}
                <div className="mt-4 space-y-3">
                  {topProducts.slice(0, 5).map((product, index) => (
                    <div key={product.productId} className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="flex size-5 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-950/30 text-[10px] font-bold text-amber-700 dark:text-amber-400">
                            {index + 1}
                          </span>
                          <span className="text-sm font-medium truncate max-w-[160px]">
                            {product.name}
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="text-sm font-semibold">{formatPriceShort(product.revenue)}</span>
                          <span className="text-xs text-muted-foreground ml-2">({product.sold} sold)</span>
                        </div>
                      </div>
                      <Progress
                        value={maxRevenue > 0 ? (product.revenue / maxRevenue) * 100 : 0}
                        className="h-1.5"
                      />
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Additional Metrics */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Store Performance</CardTitle>
          <CardDescription>Key performance indicators for your store</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">Commission Rate</p>
              <p className="text-2xl font-bold text-amber-600">{overview.commissionRate}%</p>
              <p className="text-xs text-muted-foreground">Platform fee on each sale</p>
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">Active Products</p>
              <p className="text-2xl font-bold text-emerald-600">{overview.activeProducts}/{overview.totalProducts}</p>
              <p className="text-xs text-muted-foreground">Products currently in stock</p>
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">Earnings Ratio</p>
              <p className="text-2xl font-bold text-teal-600">
                {overview.totalRevenue > 0 ? Math.round((overview.vendorEarnings / overview.totalRevenue) * 100) : 0}%
              </p>
              <p className="text-xs text-muted-foreground">Revenue after commission</p>
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">Completed Revenue</p>
              <p className="text-2xl font-bold">{formatPriceShort(overview.completedRevenue)}</p>
              <p className="text-xs text-muted-foreground">From completed/delivered orders</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default VendorAnalytics;
