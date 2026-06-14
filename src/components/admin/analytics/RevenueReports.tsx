'use client';

import { Download, Calendar } from 'lucide-react';
import React, { useState } from 'react';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { formatPriceShort } from '@/lib/utils-ecommerce';

const PIE_COLORS = ['#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4', '#f97316', '#ec4899', '#14b8a6'];

// Mock data
const REVENUE_DAILY = [
  { period: 'Mon', revenue: 12000, orders: 15, previousRevenue: 10000 },
  { period: 'Tue', revenue: 18000, orders: 22, previousRevenue: 14000 },
  { period: 'Wed', revenue: 15000, orders: 18, previousRevenue: 13000 },
  { period: 'Thu', revenue: 22000, orders: 28, previousRevenue: 17000 },
  { period: 'Fri', revenue: 19000, orders: 24, previousRevenue: 20000 },
  { period: 'Sat', revenue: 25000, orders: 32, previousRevenue: 21000 },
  { period: 'Sun', revenue: 21000, orders: 26, previousRevenue: 18000 },
];

const REVENUE_BY_CATEGORY = [
  { category: 'Electronics', revenue: 45000, percentage: 35 },
  { category: 'Fashion', revenue: 32000, percentage: 25 },
  { category: 'Home & Living', revenue: 22000, percentage: 17 },
  { category: 'Beauty', revenue: 15000, percentage: 12 },
  { category: 'Sports', revenue: 8000, percentage: 6 },
  { category: 'Others', revenue: 6000, percentage: 5 },
];

const REVENUE_BY_PAYMENT = [
  { method: 'COD', revenue: 52000, count: 65 },
  { method: 'bKash', revenue: 35000, count: 40 },
  { method: 'Nagad', revenue: 22000, count: 25 },
  { method: 'SSLCommerz', revenue: 12000, count: 12 },
  { method: 'Stripe', revenue: 7000, count: 8 },
];

export default function RevenueReports() {
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly' | 'yearly'>('daily');

  const handleExport = () => {
    const csvContent = [
      ['Period', 'Revenue (BDT)', 'Orders'],
      ...REVENUE_DAILY.map(r => [r.period, r.revenue.toString(), r.orders.toString()])
    ].map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `revenue-report-${period}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const totalRevenue = REVENUE_DAILY.reduce((sum, r) => sum + r.revenue, 0);
  const prevRevenue = REVENUE_DAILY.reduce((sum, r) => sum + (r.previousRevenue || 0), 0);
  const change = prevRevenue > 0 ? (((totalRevenue - prevRevenue) / prevRevenue) * 100).toFixed(1) : '0';

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Calendar className="h-4 w-4 text-muted-foreground" />
          <Select value={period} onValueChange={(v) => setPeriod(v as typeof period)}>
            <SelectTrigger className="w-[150px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="daily">Daily</SelectItem>
              <SelectItem value="weekly">Weekly</SelectItem>
              <SelectItem value="monthly">Monthly</SelectItem>
              <SelectItem value="yearly">Yearly</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button variant="outline" size="sm" onClick={handleExport}>
          <Download className="h-4 w-4 mr-2" />
          Export Report
        </Button>
      </div>

      {/* Period Comparison */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Total Revenue</p>
              <p className="text-2xl font-bold text-emerald-600">{formatPriceShort(totalRevenue)}</p>
            </div>
            <Badge variant={Number(change) >= 0 ? 'default' : 'destructive'} className="text-xs">
              {Number(change) >= 0 ? '+' : ''}{change}% vs previous period
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Revenue Trend Line Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Revenue Trend</CardTitle>
          <CardDescription>Revenue by {period} period</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={REVENUE_DAILY}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="period" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} tickFormatter={(v: number) => `৳${(v / 1000).toFixed(0)}k`} />
                <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} formatter={(value: number) => [formatPriceShort(value), 'Revenue']} />
                <Area type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={2} fill="url(#revGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Revenue by Category */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Revenue by Category</CardTitle>
            <CardDescription>Sales distribution across categories</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={REVENUE_BY_CATEGORY}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="category" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} />
                  <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} tickFormatter={(v: number) => `৳${(v / 1000).toFixed(0)}k`} />
                  <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} formatter={(value: number) => [formatPriceShort(value), 'Revenue']} />
                  <Bar dataKey="revenue" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Revenue by Payment Method */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Revenue by Payment Method</CardTitle>
            <CardDescription>Distribution across payment channels</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={REVENUE_BY_PAYMENT} cx="50%" cy="50%" outerRadius={100} dataKey="revenue" nameKey="method" strokeWidth={2} stroke="hsl(var(--background))" label={({ name, percent }: { name: string; percent: number }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                    {REVENUE_BY_PAYMENT.map((_entry, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} formatter={(value: number, name: string) => [formatPriceShort(value), name]} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Comparison Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Period Comparison</CardTitle>
          <CardDescription>Current vs Previous period breakdown</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 px-3 font-medium text-muted-foreground">Period</th>
                  <th className="text-right py-2 px-3 font-medium text-muted-foreground">Current</th>
                  <th className="text-right py-2 px-3 font-medium text-muted-foreground">Previous</th>
                  <th className="text-right py-2 px-3 font-medium text-muted-foreground">Change</th>
                </tr>
              </thead>
              <tbody>
                {REVENUE_DAILY.map((row) => {
                  const chg = row.previousRevenue ? (((row.revenue - row.previousRevenue) / row.previousRevenue) * 100).toFixed(1) : 'N/A';
                  return (
                    <tr key={row.period} className="border-b last:border-0">
                      <td className="py-2 px-3">{row.period}</td>
                      <td className="text-right py-2 px-3">{formatPriceShort(row.revenue)}</td>
                      <td className="text-right py-2 px-3">{row.previousRevenue ? formatPriceShort(row.previousRevenue) : '-'}</td>
                      <td className={`text-right py-2 px-3 ${Number(chg) >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                        {chg !== 'N/A' ? `${Number(chg) >= 0 ? '+' : ''}${chg}%` : '-'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
