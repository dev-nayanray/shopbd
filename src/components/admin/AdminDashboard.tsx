'use client';

import {
  DollarSign, ShoppingCart, Users, Package, TrendingUp, TrendingDown,
  ArrowRight, Eye, Activity, Zap, Server, Clock, Bell, Star,
  UserPlus, BarChart3, Target, Plus, FileText, RefreshCw, ChevronRight,
  CheckCircle2, AlertTriangle, Info, Monitor, Cpu, HardDrive, Wifi,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line,
} from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { formatPriceShort, formatDate, getStatusColor } from '@/lib/utils-ecommerce';
import { useUIStore, type AdminSection } from '@/stores/ui-store';

// ─── Types ───────────────────────────────────────────────────────────────────

interface DashboardData {
  stats: {
    totalRevenue: number; totalOrders: number; totalCustomers: number;
    totalProducts: number; pendingOrders: number; totalReviews: number;
    activeVendors: number; aov: number; conversionRate: number;
  };
  trends: {
    revenue: number; orders: number; customers: number; aov: number;
    conversionRate: number; products: number;
  };
  recentOrders: Array<{
    id: string; orderNumber: string; status: string; totalAmount: number;
    createdAt: string; user: { name: string | null; email: string };
    items: Array<{ productName: string; quantity: number; totalPrice: number }>;
  }>;
  monthlySales: Array<{ month: string; revenue: number; orders: number }>;
  periodSales: Record<string, Array<{ label: string; revenue: number; expenses: number; orders: number }>>;
  orderStatusBreakdown: Array<{ status: string; count: number }>;
  categoryStats: Array<{ id: string; name: string; slug: string; productCount: number; revenue: number }>;
  topProducts: Array<{
    id: string; name: string; totalSold: number | null; totalRevenue: number | null;
    slug?: string; mainImage?: string | null; price?: number; stock?: number;
  }>;
  vendorPerformance: Array<{
    id: string; storeName: string; logo?: string | null; rating: number;
    totalProducts: number; totalSales: number; totalEarnings: number; commissionRate: number;
  }>;
  customerAnalytics: {
    newCustomers: number; returningCustomers: number;
    growth: Array<{ month: string; new: number; returning: number }>;
  };
  aiInsights: Array<{
    id: string; type: 'positive' | 'warning' | 'info'; title: string; desc: string; action?: string;
  }>;
  realtime: {
    liveVisitors: number; activeSessions: number; serverHealth: {
      cpu: number; memory: number; disk: number; uptime: string;
    }; requestsPerMin: number; avgResponseTime: number;
  };
  activities: Array<{
    id: string; type: string; title: string; desc: string; time: string; icon: string;
  }>;
  notifications: Array<{
    id: string; type: string; title: string; desc: string; time: string; read: boolean;
  }>;
}

const EMERALD = '#10b981';
const AMBER = '#f59e0b';
const CHART_COLORS = ['#10b981', '#f59e0b', '#06b6d4', '#f97316', '#8b5cf6', '#ef4444', '#ec4899', '#14b8a6'];

// ─── Skeletons ───────────────────────────────────────────────────────────────

function StatSkeleton() {
  return (
    <Card><CardContent className="p-4"><div className="flex items-center justify-between">
      <div className="space-y-2"><Skeleton className="h-3 w-16" /><Skeleton className="h-6 w-24" /><Skeleton className="h-3 w-20" /></div>
      <Skeleton className="size-10 rounded-lg" />
    </div></CardContent></Card>
  );
}

function ChartSkeleton({ height = 260 }: { height?: number }) {
  return <Card><CardHeader><Skeleton className="h-4 w-32" /><Skeleton className="h-3 w-48" /></CardHeader>
    <CardContent><Skeleton className="w-full" style={{ height }} /></CardContent></Card>;
}

function TableSkeleton() {
  return <Card><CardHeader><Skeleton className="h-4 w-36" /></CardHeader><CardContent>
    {[1, 2, 3].map((i) => <Skeleton key={i} className="mb-2 h-10 w-full" />)}</CardContent></Card>;
}

// ─── Sub-Components ──────────────────────────────────────────────────────────

function KPIWidget({ title, value, change, icon: Icon, bgClass, textClass }: {
  title: string; value: string; change: number;
  icon: React.ElementType; bgClass: string; textClass: string;
}) {
  const isPos = change >= 0;
  return (
    <Card className="relative overflow-hidden">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">{title}</p>
            <p className="text-xl font-bold">{value}</p>
            <div className="flex items-center gap-1 text-[11px]">
              {isPos ? <TrendingUp className="size-3 text-emerald-600" /> : <TrendingDown className="size-3 text-red-500" />}
              <span className={isPos ? 'text-emerald-600' : 'text-red-500'}>{isPos ? '+' : ''}{change}%</span>
              <span className="text-muted-foreground">vs prev</span>
            </div>
          </div>
          <div className={`flex size-10 items-center justify-center rounded-lg ${bgClass}`}>
            <Icon className={`size-5 ${textClass}`} />
          </div>
        </div>
      </CardContent>
      <div className={`absolute bottom-0 left-0 h-0.5 w-full bg-gradient-to-r ${isPos ? 'from-emerald-500 to-emerald-400' : 'from-red-500 to-red-400'}`} />
    </Card>
  );
}

function RevenueChart({ periodSales }: { periodSales: DashboardData['periodSales'] }) {
  const [period, setPeriod] = useState<'7d' | '30d' | '90d' | '1y'>('30d');
  const data = periodSales[period] || [];

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div><CardTitle className="text-sm font-semibold">Revenue Analytics</CardTitle>
            <CardDescription className="text-xs">Revenue vs Expenses</CardDescription></div>
          <Tabs value={period} onValueChange={(v) => setPeriod(v as typeof period)}>
            <TabsList className="h-7">
              {(['7d', '30d', '90d', '1y'] as const).map((p) => (
                <TabsTrigger key={p} value={p} className="text-[10px] px-2 h-5">{p}</TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-[240px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={EMERALD} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={EMERALD} stopOpacity={0} />
                </linearGradient>
                <linearGradient id="expGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f97316" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis dataKey="label" tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} interval="preserveStartEnd" />
              <YAxis tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} tickFormatter={(v: number) => `৳${(v / 1000).toFixed(0)}k`} />
              <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '11px' }}
                formatter={(v: number, name: string) => [formatPriceShort(v), name === 'revenue' ? 'Revenue' : 'Expenses']} />
              <Area type="monotone" dataKey="revenue" stroke={EMERALD} strokeWidth={2} fill="url(#revGrad)" />
              <Area type="monotone" dataKey="expenses" stroke="#f97316" strokeWidth={1.5} fill="url(#expGrad)" strokeDasharray="4 2" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

function OrderAnalytics({ orderStatusBreakdown }: {
  orderStatusBreakdown: DashboardData['orderStatusBreakdown'];
}) {
  const statusColors: Record<string, string> = {
    pending: '#f59e0b', processing: '#3b82f6', confirmed: '#6366f1',
    shipped: '#8b5cf6', delivered: '#10b981', completed: '#059669',
    refunded: '#f97316', cancelled: '#ef4444',
  };
  const chartData = orderStatusBreakdown.map((s) => ({ ...s, fill: statusColors[s.status] || '#6b7280' }));

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-semibold">Order Analytics</CardTitle>
        <CardDescription className="text-xs">Orders by status distribution</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[200px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis dataKey="status" tick={{ fontSize: 9, fill: 'hsl(var(--muted-foreground))' }} />
              <YAxis tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} />
              <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '11px' }} />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {chartData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        {/* Order funnel */}
        <Separator className="my-3" />
        <div className="space-y-2">
          {orderStatusBreakdown.slice(0, 4).map((s) => {
            const total = orderStatusBreakdown.reduce((sum, x) => sum + x.count, 0) || 1;
            return (
              <div key={s.status} className="flex items-center gap-2 text-xs">
                <div className="w-16 capitalize text-muted-foreground">{s.status}</div>
                <Progress value={(s.count / total) * 100} className="h-2 flex-1" />
                <span className="w-8 text-right font-medium">{s.count}</span>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

function CustomerAnalytics({ data }: { data: DashboardData['customerAnalytics'] }) {
  const total = data.newCustomers + data.returningCustomers || 1;
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-semibold">Customer Analytics</CardTitle>
        <CardDescription className="text-xs">New vs Returning</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="mb-3 flex gap-4 text-xs">
          <div className="flex items-center gap-1.5"><div className="size-2.5 rounded-full bg-emerald-500" />
            <span className="text-muted-foreground">New</span><span className="font-semibold">{data.newCustomers}</span></div>
          <div className="flex items-center gap-1.5"><div className="size-2.5 rounded-full bg-amber-500" />
            <span className="text-muted-foreground">Returning</span><span className="font-semibold">{data.returningCustomers}</span></div>
        </div>
        <div className="mb-4 h-2 w-full overflow-hidden rounded-full bg-muted">
          <div className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 rounded-full"
            style={{ width: `${(data.newCustomers / total) * 100}%` }} />
        </div>
        <div className="h-[160px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data.growth}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis dataKey="month" tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} />
              <YAxis tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} />
              <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '11px' }} />
              <Line type="monotone" dataKey="new" stroke={EMERALD} strokeWidth={2} dot={false} name="New" />
              <Line type="monotone" dataKey="returning" stroke={AMBER} strokeWidth={2} dot={false} name="Returning" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

function AIInsightsPanel({ insights }: { insights: DashboardData['aiInsights'] }) {
  const iconMap = { positive: CheckCircle2, warning: AlertTriangle, info: Info };
  const colorMap = {
    positive: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30',
    warning: 'text-amber-600 bg-amber-50 dark:bg-amber-950/30',
    info: 'text-cyan-600 bg-cyan-50 dark:bg-cyan-950/30',
  };

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center gap-2">
          <Zap className="size-4 text-emerald-500" />
          <CardTitle className="text-sm font-semibold">AI Insights</CardTitle>
        </div>
        <CardDescription className="text-xs">Smart recommendations for your store</CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="max-h-64">
          <div className="space-y-3">
            {insights.map((insight) => {
              const Icon = iconMap[insight.type];
              return (
                <div key={insight.id} className="flex gap-3 rounded-lg border p-3 transition-colors hover:bg-muted/50">
                  <div className={`flex size-7 shrink-0 items-center justify-center rounded-md ${colorMap[insight.type]}`}>
                    <Icon className="size-3.5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium">{insight.title}</p>
                    <p className="text-[11px] text-muted-foreground leading-relaxed">{insight.desc}</p>
                    {insight.action && (
                      <Button variant="link" className="h-auto p-0 text-[11px] text-emerald-600 hover:text-emerald-700 mt-1">
                        {insight.action} <ChevronRight className="ml-0.5 size-3" />
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

function RealtimeMonitor({ data }: { data: DashboardData['realtime'] }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center gap-2">
          <Activity className="size-4 text-emerald-500" />
          <CardTitle className="text-sm font-semibold">Live Monitor</CardTitle>
          <span className="ml-auto flex items-center gap-1 text-[10px] text-emerald-600">
            <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" /> Live
          </span>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/20 p-2.5 text-center">
            <Eye className="size-4 mx-auto mb-1 text-emerald-600" />
            <p className="text-lg font-bold">{data.liveVisitors}</p>
            <p className="text-[10px] text-muted-foreground">Visitors</p>
          </div>
          <div className="rounded-lg bg-amber-50 dark:bg-amber-950/20 p-2.5 text-center">
            <Wifi className="size-4 mx-auto mb-1 text-amber-600" />
            <p className="text-lg font-bold">{data.activeSessions}</p>
            <p className="text-[10px] text-muted-foreground">Sessions</p>
          </div>
        </div>
        <Separator className="mb-3" />
        <div className="space-y-2.5">
          {[
            { label: 'CPU', value: data.serverHealth.cpu, icon: Cpu, color: data.serverHealth.cpu > 80 ? 'text-red-500' : 'text-emerald-500' },
            { label: 'Memory', value: data.serverHealth.memory, icon: Monitor, color: data.serverHealth.memory > 85 ? 'text-red-500' : 'text-amber-500' },
            { label: 'Disk', value: data.serverHealth.disk, icon: HardDrive, color: 'text-cyan-500' },
          ].map((s) => (
            <div key={s.label} className="flex items-center gap-2 text-xs">
              <s.icon className={`size-3.5 ${s.color}`} />
              <span className="w-12 text-muted-foreground">{s.label}</span>
              <Progress value={s.value} className="h-1.5 flex-1" />
              <span className="w-8 text-right font-medium">{s.value}%</span>
            </div>
          ))}
        </div>
        <div className="mt-3 flex justify-between text-[10px] text-muted-foreground">
          <span>Uptime: {data.serverHealth.uptime}</span>
          <span>{data.requestsPerMin} req/min · {data.avgResponseTime}ms avg</span>
        </div>
      </CardContent>
    </Card>
  );
}

function ActivityTimeline({ activities }: { activities: DashboardData['activities'] }) {
  const iconMap: Record<string, React.ElementType> = { ShoppingCart, UserPlus, Star };
  const colorMap: Record<string, string> = {
    order: 'bg-emerald-100 dark:bg-emerald-950/30 text-emerald-600',
    signup: 'bg-cyan-100 dark:bg-cyan-950/30 text-cyan-600',
    review: 'bg-amber-100 dark:bg-amber-950/30 text-amber-600',
  };

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center gap-2">
          <Clock className="size-4 text-emerald-500" />
          <CardTitle className="text-sm font-semibold">Activity</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className="max-h-64">
          <div className="space-y-3">
            {activities.map((act) => {
              const Icon = iconMap[act.icon] || Activity;
              return (
                <div key={act.id} className="flex gap-3">
                  <div className={`flex size-7 shrink-0 items-center justify-center rounded-full ${colorMap[act.type] || 'bg-gray-100 text-gray-600'}`}>
                    <Icon className="size-3.5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium">{act.title}</p>
                    <p className="text-[11px] text-muted-foreground truncate">{act.desc}</p>
                  </div>
                  <span className="text-[10px] text-muted-foreground whitespace-nowrap">{act.time}</span>
                </div>
              );
            })}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

function NotificationCenter({ notifications }: { notifications: DashboardData['notifications'] }) {
  const typeIcon: Record<string, React.ElementType> = { order: ShoppingCart, inventory: Package, review: Star, vendor: Users, system: Server };
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center gap-2">
          <Bell className="size-4 text-emerald-500" />
          <CardTitle className="text-sm font-semibold">Notifications</CardTitle>
          {unreadCount > 0 && <Badge className="ml-1 bg-emerald-500 text-[10px] h-5 px-1.5">{unreadCount}</Badge>}
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className="max-h-48">
          <div className="space-y-2">
            {notifications.map((n) => {
              const Icon = typeIcon[n.type] || Bell;
              return (
                <div key={n.id} className={`flex gap-2.5 rounded-md p-2 text-xs transition-colors hover:bg-muted/50 ${!n.read ? 'bg-emerald-50/50 dark:bg-emerald-950/10' : ''}`}>
                  <Icon className="size-3.5 mt-0.5 shrink-0 text-muted-foreground" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="font-medium">{n.title}</p>
                      {!n.read && <span className="size-1.5 rounded-full bg-emerald-500" />}
                    </div>
                    <p className="text-[11px] text-muted-foreground">{n.desc}</p>
                  </div>
                  <span className="text-[10px] text-muted-foreground whitespace-nowrap">{n.time}</span>
                </div>
              );
            })}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

function QuickActions({ setAdminSection }: { setAdminSection: (s: AdminSection) => void }) {
  const actions = [
    { label: 'Add Product', icon: Plus, section: 'products-add', color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 hover:bg-emerald-100 dark:hover:bg-emerald-950/50' },
    { label: 'View Orders', icon: ShoppingCart, section: 'orders', color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/30 hover:bg-amber-100 dark:hover:bg-amber-950/50' },
    { label: 'Customers', icon: Users, section: 'customers', color: 'text-cyan-600 bg-cyan-50 dark:bg-cyan-950/30 hover:bg-cyan-100 dark:hover:bg-cyan-950/50' },
    { label: 'Analytics', icon: BarChart3, section: 'analytics', color: 'text-violet-600 bg-violet-50 dark:bg-violet-950/30 hover:bg-violet-100 dark:hover:bg-violet-950/50' },
    { label: 'Coupons', icon: Target, section: 'marketing-coupons', color: 'text-rose-600 bg-rose-50 dark:bg-rose-950/30 hover:bg-rose-100 dark:hover:bg-rose-950/50' },
    { label: 'Reports', icon: FileText, section: 'reports', color: 'text-teal-600 bg-teal-50 dark:bg-teal-950/30 hover:bg-teal-100 dark:hover:bg-teal-950/50' },
  ];

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-semibold">Quick Actions</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-3 gap-2">
          {actions.map((a) => (
            <Button key={a.section} variant="ghost" className={`h-auto flex-col gap-1.5 rounded-lg p-3 ${a.color}`}
              onClick={() => setAdminSection(a.section as AdminSection)}>
              <a.icon className="size-4" />
              <span className="text-[11px] font-medium">{a.label}</span>
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function TopProductsTable({ products }: { products: DashboardData['topProducts'] }) {
  const maxSold = products.length > 0 ? Math.max(...products.map((p) => p.totalSold || 0)) || 1 : 1;

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold">Top Products</CardTitle>
          <Badge variant="secondary" className="text-[10px]">Best Sellers</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-[11px] h-8">#</TableHead>
              <TableHead className="text-[11px] h-8">Product</TableHead>
              <TableHead className="text-[11px] h-8 text-right">Sold</TableHead>
              <TableHead className="text-[11px] h-8 text-right">Revenue</TableHead>
              <TableHead className="text-[11px] h-8 w-20">Trend</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.slice(0, 6).map((p, i) => (
              <TableRow key={p.id}>
                <TableCell className="text-xs font-medium">{i + 1}</TableCell>
                <TableCell className="text-xs max-w-[120px] truncate font-medium">{p.name}</TableCell>
                <TableCell className="text-xs text-right">{p.totalSold || 0}</TableCell>
                <TableCell className="text-xs text-right">{formatPriceShort(p.totalRevenue || 0)}</TableCell>
                <TableCell>
                  <Progress value={((p.totalSold || 0) / maxSold) * 100} className="h-1.5" />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

function RecentOrdersTable({ orders, setAdminSection }: {
  orders: DashboardData['recentOrders']; setAdminSection: (s: AdminSection) => void;
}) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold">Recent Orders</CardTitle>
          <Button variant="ghost" size="sm" className="text-emerald-600 hover:text-emerald-700 h-7 text-xs"
            onClick={() => setAdminSection('orders')}>
            View All <ArrowRight className="ml-1 size-3" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-[11px] h-8">Order</TableHead>
                <TableHead className="text-[11px] h-8">Customer</TableHead>
                <TableHead className="text-[11px] h-8 text-right">Total</TableHead>
                <TableHead className="text-[11px] h-8">Status</TableHead>
                <TableHead className="text-[11px] h-8">Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="text-center py-6 text-xs text-muted-foreground">No orders yet</TableCell></TableRow>
              ) : orders.slice(0, 6).map((o) => (
                <TableRow key={o.id}>
                  <TableCell className="text-xs font-medium">#{o.orderNumber}</TableCell>
                  <TableCell className="text-xs">{o.user.name || o.user.email}</TableCell>
                  <TableCell className="text-xs font-medium text-right">{formatPriceShort(o.totalAmount)}</TableCell>
                  <TableCell>
                    <Badge variant="secondary" className={`text-[10px] capitalize ${getStatusColor(o.status)}`}>{o.status}</Badge>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">{formatDate(o.createdAt)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}

function CategoryPerformanceChart({ categories }: { categories: DashboardData['categoryStats'] }) {
  const data = categories.filter((c) => c.productCount > 0).slice(0, 6).map((c) => ({ name: c.name, value: c.productCount }));

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-semibold">Category Performance</CardTitle>
        <CardDescription className="text-xs">Products by category</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[200px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data} cx="50%" cy="50%" innerRadius={45} outerRadius={75} dataKey="value" nameKey="name"
                strokeWidth={2} stroke="hsl(var(--background))">
                {data.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '11px' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-1 grid grid-cols-2 gap-1">
          {data.map((item, i) => (
            <div key={item.name} className="flex items-center gap-1.5 text-[11px]">
              <div className="size-2 rounded-full" style={{ backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }} />
              <span className="text-muted-foreground truncate">{item.name}</span>
              <span className="ml-auto font-medium">{item.value}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function VendorPerformance({ vendors }: { vendors: DashboardData['vendorPerformance'] }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-semibold">Top Vendors</CardTitle>
        <CardDescription className="text-xs">By total earnings</CardDescription>
      </CardHeader>
      <CardContent>
        {vendors.length === 0 ? (
          <p className="py-6 text-center text-xs text-muted-foreground">No approved vendors yet</p>
        ) : (
          <div className="space-y-3">
            {vendors.map((v, i) => (
              <div key={v.id} className="flex items-center gap-3">
                <div className="flex size-7 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950/30 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                  {i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium truncate">{v.storeName}</p>
                  <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                    <span>{v.totalProducts} products</span>
                    <span>·</span>
                    <span className="flex items-center gap-0.5"><Star className="size-2.5 fill-amber-400 text-amber-400" />{v.rating.toFixed(1)}</span>
                    <span>·</span>
                    <span>{v.totalSales} sales</span>
                  </div>
                </div>
                <span className="text-xs font-semibold">{formatPriceShort(v.totalEarnings)}</span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ─── Main Dashboard ──────────────────────────────────────────────────────────

export function AdminDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const { setAdminSection } = useUIStore();

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch('/api/admin/dashboard');
        if (res.ok) { const json = await res.json(); setData(json); }
      } catch (error) { console.error('Failed to fetch dashboard data:', error); }
      finally { setLoading(false); }
    }
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="p-4 lg:p-6 space-y-4">
        <div className="flex items-center justify-between"><div><Skeleton className="h-7 w-44 mb-1" /><Skeleton className="h-3 w-64" /></div>
          <Skeleton className="h-8 w-24" /></div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => <StatSkeleton key={i} />)}
        </div>
        <div className="grid gap-4 lg:grid-cols-2"><ChartSkeleton /><ChartSkeleton /></div>
        <div className="grid gap-4 lg:grid-cols-3"><TableSkeleton /><TableSkeleton /><ChartSkeleton height={200} /></div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex flex-1 items-center justify-center p-8">
        <div className="text-center">
          <AlertTriangle className="size-10 mx-auto mb-3 text-amber-500" />
          <h2 className="mb-1 text-lg font-semibold">Failed to load dashboard</h2>
          <p className="text-sm text-muted-foreground">Please try refreshing the page.</p>
          <Button variant="outline" className="mt-3" onClick={() => window.location.reload()}>
            <RefreshCw className="mr-2 size-4" /> Refresh
          </Button>
        </div>
      </div>
    );
  }

  const { stats, trends, recentOrders, periodSales, orderStatusBreakdown,
    categoryStats, topProducts, vendorPerformance, customerAnalytics,
    aiInsights, realtime, activities, notifications } = data;

  const kpis = [
    { title: 'Revenue', value: formatPriceShort(stats.totalRevenue), change: trends.revenue, icon: DollarSign, bgClass: 'bg-emerald-50 dark:bg-emerald-950/30', textClass: 'text-emerald-600' },
    { title: 'Orders', value: stats.totalOrders.toLocaleString(), change: trends.orders, icon: ShoppingCart, bgClass: 'bg-amber-50 dark:bg-amber-950/30', textClass: 'text-amber-600' },
    { title: 'Customers', value: stats.totalCustomers.toLocaleString(), change: trends.customers, icon: Users, bgClass: 'bg-cyan-50 dark:bg-cyan-950/30', textClass: 'text-cyan-600' },
    { title: 'Products', value: stats.totalProducts.toLocaleString(), change: trends.products, icon: Package, bgClass: 'bg-rose-50 dark:bg-rose-950/30', textClass: 'text-rose-600' },
    { title: 'Avg. Order', value: formatPriceShort(stats.aov), change: trends.aov, icon: Target, bgClass: 'bg-violet-50 dark:bg-violet-950/30', textClass: 'text-violet-600' },
    { title: 'Conversion', value: `${stats.conversionRate}%`, change: trends.conversionRate, icon: BarChart3, bgClass: 'bg-teal-50 dark:bg-teal-950/30', textClass: 'text-teal-600' },
  ];

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <div className="p-4 lg:p-6 space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Executive Dashboard</h1>
          <p className="text-sm text-muted-foreground">Welcome back! Here&apos;s your store overview — {today}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="text-xs h-8" onClick={() => window.location.reload()}>
            <RefreshCw className="mr-1.5 size-3.5" /> Refresh
          </Button>
          <Button size="sm" className="text-xs h-8 bg-emerald-600 hover:bg-emerald-700" onClick={() => setAdminSection('analytics')}>
            <BarChart3 className="mr-1.5 size-3.5" /> Full Analytics
          </Button>
        </div>
      </div>

      {/* Quick stats bar */}
      <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
        <span className="flex items-center gap-1"><span className="size-1.5 rounded-full bg-amber-500" />{stats.pendingOrders} pending orders</span>
        <span className="flex items-center gap-1"><span className="size-1.5 rounded-full bg-emerald-500" />{stats.activeVendors} active vendors</span>
        <span className="flex items-center gap-1"><span className="size-1.5 rounded-full bg-cyan-500" />{stats.totalReviews} reviews</span>
      </div>

      {/* KPI Widgets */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {kpis.map((kpi) => <KPIWidget key={kpi.title} {...kpi} />)}
      </div>

      {/* Charts Row */}
      <div className="grid gap-4 lg:grid-cols-2">
        <RevenueChart periodSales={periodSales} />
        <OrderAnalytics orderStatusBreakdown={orderStatusBreakdown} />
      </div>

      {/* Customer + AI + Realtime Row */}
      <div className="grid gap-4 lg:grid-cols-3">
        <CustomerAnalytics data={customerAnalytics} />
        <AIInsightsPanel insights={aiInsights} />
        <RealtimeMonitor data={realtime} />
      </div>

      {/* Activity + Notifications + Quick Actions Row */}
      <div className="grid gap-4 lg:grid-cols-3">
        <ActivityTimeline activities={activities} />
        <NotificationCenter notifications={notifications} />
        <QuickActions setAdminSection={setAdminSection} />
      </div>

      {/* Tables Row */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <RecentOrdersTable orders={recentOrders} setAdminSection={setAdminSection} />
        </div>
        <TopProductsTable products={topProducts} />
      </div>

      {/* Category + Vendor Row */}
      <div className="grid gap-4 lg:grid-cols-2">
        <CategoryPerformanceChart categories={categoryStats} />
        <VendorPerformance vendors={vendorPerformance} />
      </div>
    </div>
  );
}

export default AdminDashboard;
