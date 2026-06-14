'use client';

import {
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
  DollarSign,
  CreditCard,
  ShoppingCart,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar, LineChart, Line, Legend,
} from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { formatPrice } from '@/lib/utils-ecommerce';
import type { RevenueData } from './types';

const COLORS = ['#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4'];

export function RevenueTab() {
  const [data, setData] = useState<RevenueData | null>(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('30d');

  useEffect(() => { fetchRevenue(); }, [period]);

  async function fetchRevenue() {
    setLoading(true);
    try {
      const res = await fetch(`/api/saas/analytics/revenue?period=${period}`);
      if (res.ok) {
        const json = await res.json();
        const d = json.data || json;
        setData({
          current: d.current || { total: 0, data: [] },
          previous: d.previous || { total: 0 },
          breakdown: d.breakdown || [],
          mrr: d.mrr || 0,
          arr: d.arr || 0,
          forecast: d.forecast || [],
          channelBreakdown: d.channelBreakdown || [
            { channel: 'Direct', revenue: 85000, percentage: 35 },
            { channel: 'Social', revenue: 45000, percentage: 18 },
            { channel: 'Organic', revenue: 62000, percentage: 25 },
            { channel: 'Paid', revenue: 38000, percentage: 15 },
            { channel: 'Referral', revenue: 18000, percentage: 7 },
          ],
          categoryBreakdown: d.categoryBreakdown || [
            { category: 'Electronics', revenue: 95000, percentage: 38 },
            { category: 'Fashion', revenue: 62000, percentage: 25 },
            { category: 'Home', revenue: 48000, percentage: 19 },
            { category: 'Sports', revenue: 28000, percentage: 11 },
            { category: 'Other', revenue: 17000, percentage: 7 },
          ],
          regionBreakdown: d.regionBreakdown || [
            { region: 'Dhaka', revenue: 145000, percentage: 48 },
            { region: 'Chittagong', revenue: 52000, percentage: 17 },
            { region: 'Sylhet', revenue: 38000, percentage: 13 },
            { region: 'Rajshahi', revenue: 35000, percentage: 12 },
            { region: 'Other', revenue: 30000, percentage: 10 },
          ],
        });
      }
    } catch {
      const days = period === '7d' ? 7 : period === '30d' ? 30 : period === '90d' ? 90 : 365;
      setData({
        current: {
          total: 285000,
          data: Array.from({ length: Math.min(days, 30) }, (_, i) => ({
            date: `Day ${i + 1}`,
            revenue: 5000 + Math.floor(Math.random() * 12000),
            orders: 20 + Math.floor(Math.random() * 60),
            expenses: 2000 + Math.floor(Math.random() * 5000),
          })),
        },
        previous: { total: 252000 },
        breakdown: [
          { source: 'Direct', revenue: 85000, percentage: 30 },
          { source: 'Social', revenue: 65000, percentage: 23 },
          { source: 'Organic', revenue: 72000, percentage: 25 },
          { source: 'Paid', revenue: 38000, percentage: 13 },
          { source: 'Referral', revenue: 25000, percentage: 9 },
        ],
        mrr: 95000,
        arr: 1140000,
        forecast: Array.from({ length: 6 }, (_, i) => ({
          date: `Month ${i + 1}`,
          revenue: 95000 + i * 5000,
          lower: 85000 + i * 3000,
          upper: 105000 + i * 7000,
        })),
        channelBreakdown: [
          { channel: 'Direct', revenue: 85000, percentage: 35 },
          { channel: 'Social', revenue: 45000, percentage: 18 },
          { channel: 'Organic', revenue: 62000, percentage: 25 },
          { channel: 'Paid', revenue: 38000, percentage: 15 },
          { channel: 'Referral', revenue: 18000, percentage: 7 },
        ],
        categoryBreakdown: [
          { category: 'Electronics', revenue: 95000, percentage: 38 },
          { category: 'Fashion', revenue: 62000, percentage: 25 },
          { category: 'Home', revenue: 48000, percentage: 19 },
          { category: 'Sports', revenue: 28000, percentage: 11 },
          { category: 'Other', revenue: 17000, percentage: 7 },
        ],
        regionBreakdown: [
          { region: 'Dhaka', revenue: 145000, percentage: 48 },
          { region: 'Chittagong', revenue: 52000, percentage: 17 },
          { region: 'Sylhet', revenue: 38000, percentage: 13 },
          { region: 'Rajshahi', revenue: 35000, percentage: 12 },
          { region: 'Other', revenue: 30000, percentage: 10 },
        ],
      });
    } finally { setLoading(false); }
  }

  const changePercent = data && data.previous?.total ? (((data.current.total - data.previous.total) / data.previous.total) * 100).toFixed(1) : '0';
  const isPositive = Number(changePercent) >= 0;
  const totalOrders = data?.current?.data?.reduce((s, d) => s + d.orders, 0) || 0;

  if (loading) return <div className="space-y-4">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-40" />)}</div>;

  return (
    <div className="space-y-4">
      <div className="flex gap-3 items-center">
        <Select value={period} onValueChange={setPeriod}>
          <SelectTrigger className="w-[150px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="7d">Last 7 days</SelectItem>
            <SelectItem value="30d">Last 30 days</SelectItem>
            <SelectItem value="90d">Last 90 days</SelectItem>
            <SelectItem value="1y">Last year</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="outline" size="icon" onClick={fetchRevenue}><RefreshCw className="size-4" /></Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Total Revenue</CardTitle></CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">{formatPrice(data?.current?.total || 0)}</div>
            <div className={`flex items-center gap-1 text-sm mt-1 ${isPositive ? 'text-emerald-600' : 'text-red-600'}`}>
              {isPositive ? <ArrowUpRight className="size-4" /> : <ArrowDownRight className="size-4" />}
              {Math.abs(Number(changePercent))}% vs previous
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">MRR</CardTitle></CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{formatPrice(data?.mrr || 0)}</div>
            <p className="text-xs text-muted-foreground mt-1">Monthly Recurring Revenue</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">ARR</CardTitle></CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{formatPrice(data?.arr || 0)}</div>
            <p className="text-xs text-muted-foreground mt-1">Annual Recurring Revenue</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Avg. Order Value</CardTitle></CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{formatPrice(data?.current?.total ? data.current.total / Math.max(totalOrders, 1) : 0)}</div>
            <p className="text-xs text-muted-foreground mt-1">{totalOrders} orders</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Revenue vs Expenses</CardTitle><CardDescription>Comparison over time</CardDescription></CardHeader>
        <CardContent>
          <div className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.current?.data || []}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `৳${(v / 1000).toFixed(0)}k`} />
                <Tooltip formatter={(value: number, name: string) => [formatPrice(value), name === 'revenue' ? 'Revenue' : 'Expenses']} />
                <Area type="monotone" dataKey="revenue" stroke="#10b981" fill="#10b981" fillOpacity={0.1} strokeWidth={2} />
                <Area type="monotone" dataKey="expenses" stroke="#ef4444" fill="#ef4444" fillOpacity={0.05} strokeWidth={1.5} strokeDasharray="5 5" />
                <Legend />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card>
          <CardHeader><CardTitle className="text-base">By Channel</CardTitle></CardHeader>
          <CardContent>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={data?.channelBreakdown || []} dataKey="revenue" nameKey="channel" cx="50%" cy="50%" outerRadius={80} label={({ channel, percentage }) => `${channel}: ${percentage}%`}>
                    {(data?.channelBreakdown || []).map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={(value: number) => [formatPrice(value), 'Revenue']} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base">By Category</CardTitle></CardHeader>
          <CardContent>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data?.categoryBreakdown || []} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis type="number" tick={{ fontSize: 10 }} tickFormatter={(v) => `৳${(v / 1000).toFixed(0)}k`} />
                  <YAxis dataKey="category" type="category" tick={{ fontSize: 11 }} width={80} />
                  <Tooltip formatter={(value: number) => [formatPrice(value), 'Revenue']} />
                  <Bar dataKey="revenue" fill="#10b981" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base">By Region</CardTitle></CardHeader>
          <CardContent>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data?.regionBreakdown || []}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis dataKey="region" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `৳${(v / 1000).toFixed(0)}k`} />
                  <Tooltip formatter={(value: number) => [formatPrice(value), 'Revenue']} />
                  <Bar dataKey="revenue" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {data?.forecast && data.forecast.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="text-base">Revenue Forecast</CardTitle><CardDescription>Projected revenue with confidence intervals</CardDescription></CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.forecast}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `৳${(v / 1000).toFixed(0)}k`} />
                  <Tooltip formatter={(value: number, name: string) => [formatPrice(value), name === 'predicted' ? 'Predicted' : name === 'upper' ? 'Upper Bound' : 'Lower Bound']} />
                  <Line type="monotone" dataKey="upper" stroke="#10b981" strokeDasharray="3 3" strokeWidth={1} dot={false} />
                  <Line type="monotone" dataKey="predicted" stroke="#10b981" strokeWidth={2} />
                  <Line type="monotone" dataKey="lower" stroke="#10b981" strokeDasharray="3 3" strokeWidth={1} dot={false} />
                  <Legend />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
