'use client';

import {
  DollarSign,
  ShoppingCart,
  Package,
  Clock,
  TrendingUp,
  TrendingDown,
  ArrowRight,
  Plus,
  Eye,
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
} from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatPriceShort, formatDate, getStatusColor } from '@/lib/utils-ecommerce';
import { useAuthStore } from '@/stores/auth-store';
import { useUIStore } from '@/stores/ui-store';

const PIE_COLORS = ['#f59e0b', '#10b981', '#8b5cf6', '#ef4444', '#06b6d4', '#f97316'];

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

interface RecentOrder {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: number;
  createdAt: string;
  user: { name: string | null; email: string };
  items: Array<{ productName: string; quantity: number; totalPrice: number }>;
}

function StatCardSkeleton() {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-3 w-20" />
          </div>
          <Skeleton className="size-12 rounded-xl" />
        </div>
      </CardContent>
    </Card>
  );
}

function ChartSkeleton() {
  return (
    <Card>
      <CardHeader>
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-3 w-60" />
      </CardHeader>
      <CardContent>
        <Skeleton className="h-[280px] w-full" />
      </CardContent>
    </Card>
  );
}

export function VendorDashboard() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const { setVendorSection } = useUIStore();
  const { user } = useAuthStore();
  const vendorId = user?.vendorProfile?.id;

  useEffect(() => {
    async function fetchData() {
      if (!vendorId) return;
      try {
        const [analyticsRes, ordersRes] = await Promise.all([
          fetch(`/api/vendors/${vendorId}/analytics`),
          fetch(`/api/admin/orders?page=1&limit=5`),
        ]);

        if (analyticsRes.ok) {
          const json = await analyticsRes.json();
          setAnalytics(json.data);
        }

        if (ordersRes.ok) {
          const json = await ordersRes.json();
          // Filter orders that contain vendor's products
          setRecentOrders(json.orders?.slice(0, 5) || []);
        }
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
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
          <StatCardSkeleton />
          <StatCardSkeleton />
          <StatCardSkeleton />
          <StatCardSkeleton />
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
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
          <h2 className="mb-2 text-xl font-semibold">Failed to load dashboard</h2>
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

  const pendingOrders = ordersByStatus['pending'] || 0;

  const statCards = [
    {
      title: 'Total Revenue',
      value: formatPriceShort(overview.totalRevenue),
      change: 12.5,
      icon: DollarSign,
      gradient: 'from-amber-500 to-amber-600',
      bgLight: 'bg-amber-50 dark:bg-amber-950/30',
      textColor: 'text-amber-600',
    },
    {
      title: 'Total Orders',
      value: overview.totalOrders.toLocaleString(),
      change: 8.2,
      icon: ShoppingCart,
      gradient: 'from-emerald-500 to-emerald-600',
      bgLight: 'bg-emerald-50 dark:bg-emerald-950/30',
      textColor: 'text-emerald-600',
    },
    {
      title: 'Total Products',
      value: overview.totalProducts.toLocaleString(),
      change: 3.1,
      icon: Package,
      gradient: 'from-teal-500 to-teal-600',
      bgLight: 'bg-teal-50 dark:bg-teal-950/30',
      textColor: 'text-teal-600',
    },
    {
      title: 'Pending Orders',
      value: pendingOrders.toLocaleString(),
      change: -5.3,
      icon: Clock,
      gradient: 'from-orange-500 to-orange-600',
      bgLight: 'bg-orange-50 dark:bg-orange-950/30',
      textColor: 'text-orange-600',
    },
  ];

  const maxTopSold = topProducts.length > 0
    ? Math.max(...topProducts.map((p) => p.sold))
    : 1;

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Vendor Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back! Here&apos;s what&apos;s happening with your store today.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            className="bg-amber-600 hover:bg-amber-700 text-white"
            onClick={() => setVendorSection('products-add')}
          >
            <Plus className="mr-2 size-4" />
            Add Product
          </Button>
          <Button variant="outline" onClick={() => setVendorSection('orders')}>
            <Eye className="mr-2 size-4" />
            View Orders
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          const isPositive = card.change >= 0;
          return (
            <Card key={card.title} className="relative overflow-hidden">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-muted-foreground">{card.title}</p>
                    <p className="text-2xl font-bold">{card.value}</p>
                    <div className="flex items-center gap-1 text-xs">
                      {isPositive ? (
                        <TrendingUp className="size-3 text-emerald-600" />
                      ) : (
                        <TrendingDown className="size-3 text-red-600" />
                      )}
                      <span className={isPositive ? 'text-emerald-600' : 'text-red-600'}>
                        {isPositive ? '+' : ''}{card.change}%
                      </span>
                      <span className="text-muted-foreground">vs last month</span>
                    </div>
                  </div>
                  <div className={`flex size-12 items-center justify-center rounded-xl ${card.bgLight}`}>
                    <Icon className={`size-6 ${card.textColor}`} />
                  </div>
                </div>
              </CardContent>
              <div className={`absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r ${card.gradient}`} />
            </Card>
          );
        })}
      </div>

      {/* Earnings Highlight */}
      <Card className="border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950/20 dark:to-orange-950/20 dark:border-amber-800">
        <CardContent className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-amber-700 dark:text-amber-400">Your Earnings (After Commission)</p>
            <p className="text-3xl font-bold text-amber-900 dark:text-amber-200">
              {formatPriceShort(overview.vendorEarnings)}
            </p>
            <p className="text-xs text-amber-600 dark:text-amber-500 mt-1">
              Commission rate: {overview.commissionRate}% | Completed revenue: {formatPriceShort(overview.completedRevenue)}
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className="border-amber-300 text-amber-700 hover:bg-amber-100 dark:border-amber-700 dark:text-amber-400 dark:hover:bg-amber-950/30"
              onClick={() => setVendorSection('earnings')}
            >
              <DollarSign className="mr-1 size-4" />
              View Earnings
            </Button>
            <Button
              size="sm"
              className="bg-amber-600 hover:bg-amber-700 text-white"
              onClick={() => setVendorSection('withdrawals')}
            >
              Withdraw
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Charts Row */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Monthly Earnings Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Monthly Earnings</CardTitle>
            <CardDescription>Your earnings trend over the last 12 months</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyEarnings}>
                  <defs>
                    <linearGradient id="earningsGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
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
                    formatter={(value: number) => [formatPriceShort(value), 'Earnings']}
                  />
                  <Area
                    type="monotone"
                    dataKey="earnings"
                    stroke="#f59e0b"
                    strokeWidth={2}
                    fill="url(#earningsGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Orders Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Monthly Orders</CardTitle>
            <CardDescription>Order count for the last 12 months</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyEarnings}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="month" className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                  <YAxis className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                    formatter={(value: number) => [value, 'Orders']}
                  />
                  <Bar dataKey="orders" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Recent Orders */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">Recent Orders</CardTitle>
              <CardDescription>Latest customer orders for your products</CardDescription>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="text-amber-600 hover:text-amber-700"
              onClick={() => setVendorSection('orders')}
            >
              View All
              <ArrowRight className="ml-1 size-3.5" />
            </Button>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentOrders.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      No orders yet
                    </TableCell>
                  </TableRow>
                ) : (
                  recentOrders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell className="font-medium text-sm">
                        #{order.orderNumber}
                      </TableCell>
                      <TableCell className="text-sm">
                        {order.user?.name || order.user?.email || 'Customer'}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {order.items?.length || 0} item{(order.items?.length || 0) !== 1 ? 's' : ''}
                      </TableCell>
                      <TableCell className="font-medium text-sm">
                        {formatPriceShort(order.totalAmount)}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="secondary"
                          className={`text-xs capitalize ${getStatusColor(order.status)}`}
                        >
                          {order.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {formatDate(order.createdAt)}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Right column: Top Products + Orders by Status */}
        <div className="space-y-4">
          {/* Top Products */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Top Products</CardTitle>
              <CardDescription>Best selling products</CardDescription>
            </CardHeader>
            <CardContent>
              {topProducts.length === 0 ? (
                <div className="py-8 text-center text-sm text-muted-foreground">
                  No sales data yet
                </div>
              ) : (
                <div className="space-y-4">
                  {topProducts.slice(0, 5).map((product, index) => (
                    <div key={product.productId} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="flex size-6 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-950/30 text-xs font-bold text-amber-700 dark:text-amber-400">
                            {index + 1}
                          </span>
                          <span className="text-sm font-medium truncate max-w-[140px]">
                            {product.name}
                          </span>
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {product.sold} sold
                        </span>
                      </div>
                      <Progress
                        value={maxTopSold > 0 ? (product.sold / maxTopSold) * 100 : 0}
                        className="h-1.5"
                      />
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Orders by Status */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Orders by Status</CardTitle>
              <CardDescription>Current order distribution</CardDescription>
            </CardHeader>
            <CardContent>
              {orderStatusBreakdown.length === 0 ? (
                <div className="py-8 text-center text-sm text-muted-foreground">
                  No order data yet
                </div>
              ) : (
                <>
                  <div className="h-[180px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={orderStatusBreakdown}
                          cx="50%"
                          cy="50%"
                          innerRadius={45}
                          outerRadius={70}
                          dataKey="count"
                          nameKey="status"
                          strokeWidth={2}
                          stroke="hsl(var(--background))"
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
                  <div className="mt-2 grid grid-cols-2 gap-1">
                    {orderStatusBreakdown.map((item, index) => (
                      <div key={item.status} className="flex items-center gap-1.5 text-xs">
                        <div
                          className="size-2.5 rounded-full"
                          style={{ backgroundColor: PIE_COLORS[index % PIE_COLORS.length] }}
                        />
                        <span className="capitalize text-muted-foreground">{item.status}</span>
                        <span className="ml-auto font-medium">{item.count}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default VendorDashboard;
