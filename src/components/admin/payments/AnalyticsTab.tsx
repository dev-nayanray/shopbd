'use client';

import {
  DollarSign,
  TrendingUp,
  AlertCircle,
  RotateCcw,
  CreditCard,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, BarChart, Bar } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatPriceShort } from '@/lib/utils-ecommerce';
import type { PaymentAnalytics } from './types';

const GATEWAY_COLORS: Record<string, string> = {
  stripe: '#635BFF',
  paypal: '#003087',
  bkash: '#E2136E',
  nagad: '#F6921E',
  sslcommerz: '#00A651',
  rocket: '#8B2F8B',
  cod: '#6B7280',
};

export function AnalyticsTab() {
  const [analytics, setAnalytics] = useState<PaymentAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  async function fetchAnalytics() {
    setLoading(true);
    try {
      const res = await fetch('/api/payments/analytics');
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

  const summaryCards = analytics
    ? [
        {
          title: 'Total Revenue',
          value: formatPriceShort(analytics.totalRevenue),
          icon: DollarSign,
          iconBg: 'bg-emerald-50 dark:bg-emerald-950/30',
          iconColor: 'text-emerald-600',
          gradient: 'from-emerald-500 to-emerald-600',
          change: '+12.5%',
          up: true,
        },
        {
          title: "Today's Revenue",
          value: formatPriceShort(analytics.todayRevenue),
          icon: TrendingUp,
          iconBg: 'bg-emerald-50 dark:bg-emerald-950/30',
          iconColor: 'text-emerald-600',
          gradient: 'from-emerald-500 to-teal-500',
          change: '+8.3%',
          up: true,
        },
        {
          title: 'Pending',
          value: formatPriceShort(analytics.pendingAmount),
          icon: AlertCircle,
          iconBg: 'bg-amber-50 dark:bg-amber-950/30',
          iconColor: 'text-amber-600',
          gradient: 'from-amber-500 to-amber-600',
          change: '-3.2%',
          up: false,
        },
        {
          title: 'Refunded',
          value: formatPriceShort(analytics.refundedAmount),
          icon: RotateCcw,
          iconBg: 'bg-red-50 dark:bg-red-950/30',
          iconColor: 'text-red-600',
          gradient: 'from-red-500 to-red-600',
          change: '+1.8%',
          up: true,
        },
        {
          title: 'Gateway Fees',
          value: formatPriceShort(analytics.totalFees),
          icon: CreditCard,
          iconBg: 'bg-fuchsia-50 dark:bg-fuchsia-950/30',
          iconColor: 'text-fuchsia-600',
          gradient: 'from-fuchsia-500 to-fuchsia-600',
          change: '+5.1%',
          up: true,
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {loading
          ? Array.from({ length: 5 }).map((_, i) => (
              <Card key={i} className="relative overflow-hidden">
                <CardContent className="p-6">
                  <Skeleton className="h-4 w-24 mb-2" />
                  <Skeleton className="h-8 w-32 mb-1" />
                  <Skeleton className="h-3 w-16" />
                </CardContent>
              </Card>
            ))
          : summaryCards.map((card) => (
              <Card key={card.title} className="relative overflow-hidden">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-muted-foreground truncate">{card.title}</p>
                      <p className="text-2xl font-bold mt-1">{card.value}</p>
                      <div className="flex items-center gap-1 mt-1">
                        {card.up ? (
                          <ArrowUpRight className="size-3 text-emerald-500" />
                        ) : (
                          <ArrowDownRight className="size-3 text-red-500" />
                        )}
                        <span
                          className={`text-xs font-medium ${
                            card.up ? 'text-emerald-500' : 'text-red-500'
                          }`}
                        >
                          {card.change}
                        </span>
                        <span className="text-xs text-muted-foreground">vs last period</span>
                      </div>
                    </div>
                    <div className={`flex size-12 items-center justify-center rounded-xl ${card.iconBg} shrink-0`}>
                      <card.icon className={`size-6 ${card.iconColor}`} />
                    </div>
                  </div>
                </CardContent>
                <div className={`absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r ${card.gradient}`} />
              </Card>
            ))}
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Revenue by Gateway - Pie Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Revenue by Gateway</CardTitle>
            <CardDescription>Payment distribution across gateways</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center h-[300px]">
                <Skeleton className="h-[300px] w-[300px] rounded-full" />
              </div>
            ) : analytics?.revenueByGateway && analytics.revenueByGateway.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={analytics.revenueByGateway}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={3}
                    dataKey="value"
                    nameKey="name"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {analytics.revenueByGateway.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={entry.color || GATEWAY_COLORS[entry.name.toLowerCase()] || '#6B7280'}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number) => formatPriceShort(value)}
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid hsl(var(--border))',
                      backgroundColor: 'hsl(var(--popover))',
                      color: 'hsl(var(--popover-foreground))',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                No gateway data available
              </div>
            )}
          </CardContent>
        </Card>

        {/* Transaction Volume Trend - Line Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Transaction Volume</CardTitle>
            <CardDescription>Daily transaction count and amount</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-[300px] w-full" />
            ) : analytics?.transactionTrend && analytics.transactionTrend.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={analytics.transactionTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis
                    dataKey="date"
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                    tickFormatter={(val) => {
                      const d = new Date(val);
                      return `${d.getDate()}/${d.getMonth() + 1}`;
                    }}
                  />
                  <YAxis
                    yAxisId="amount"
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                    tickFormatter={(val) => `৳${(val / 1000).toFixed(0)}k`}
                  />
                  <YAxis
                    yAxisId="count"
                    orientation="right"
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid hsl(var(--border))',
                      backgroundColor: 'hsl(var(--popover))',
                      color: 'hsl(var(--popover-foreground))',
                    }}
                    formatter={(value: number, name: string) =>
                      name === 'amount' ? formatPriceShort(value) : `${value} txns`
                    }
                  />
                  <Legend />
                  <Line
                    yAxisId="amount"
                    type="monotone"
                    dataKey="amount"
                    name="Amount"
                    stroke="#10b981"
                    strokeWidth={2}
                    dot={false}
                    activeDot={{ r: 4 }}
                  />
                  <Line
                    yAxisId="count"
                    type="monotone"
                    dataKey="count"
                    name="Count"
                    stroke="#6366f1"
                    strokeWidth={2}
                    dot={false}
                    activeDot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                No trend data available
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Success Rate by Gateway */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Success Rate by Gateway</CardTitle>
          <CardDescription>Payment success rate across different gateways</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <Skeleton className="h-[250px] w-full" />
          ) : analytics?.successRateByGateway && analytics.successRateByGateway.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={analytics.successRateByGateway}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis
                  dataKey="gateway"
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                  tickFormatter={(val) => val.charAt(0).toUpperCase() + val.slice(1)}
                />
                <YAxis
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                  domain={[0, 100]}
                  tickFormatter={(val) => `${val}%`}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid hsl(var(--border))',
                    backgroundColor: 'hsl(var(--popover))',
                    color: 'hsl(var(--popover-foreground))',
                  }}
                  formatter={(value: number, name: string) => {
                    if (name === 'rate') return `${value.toFixed(1)}%`;
                    return value;
                  }}
                />
                <Legend />
                <Bar dataKey="rate" name="Success Rate" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[250px] text-muted-foreground">
              No success rate data available
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default AnalyticsTab;
