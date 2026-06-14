'use client';

import {
  Users,
  UserPlus,
  RefreshCw,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import React, { useState, useEffect } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

interface AnalyticsStats {
  totalCustomers: number;
  newThisMonth: number;
  activeCustomers: number;
  retentionRate: number;
  churnRate: number;
  growthPercent: number;
}

interface AnalyticsData {
  stats: AnalyticsStats;
  customerGrowth: Array<{ month: string; total: number; new: number }>;
  groupDistribution: Array<{ name: string; value: number; color: string }>;
  ltvDistribution: Array<{ range: string; count: number }>;
}

export function CustomerAnalytics() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch('/api/admin/customers/analytics');
        const json = await res.json();
        setData({
          stats: json.stats || null,
          customerGrowth: json.customerGrowth || [],
          groupDistribution: json.groupDistribution || [],
          ltvDistribution: json.ltvDistribution || [],
        });
      } catch (err) {
        console.error('Error fetching analytics:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <Skeleton className="h-80" />
          <Skeleton className="h-80" />
        </div>
      </div>
    );
  }

  if (!data || !data.stats) return null;

  const summaryCards = [
    {
      title: 'Total Customers',
      value: data.stats.totalCustomers,
      icon: Users,
      trend: data.stats.growthPercent,
      bgColor: 'bg-emerald-50 dark:bg-emerald-950/20',
      iconColor: 'text-emerald-600 dark:text-emerald-400',
    },
    {
      title: 'New This Month',
      value: data.stats.newThisMonth,
      icon: UserPlus,
      trend: data.stats.growthPercent,
      bgColor: 'bg-blue-50 dark:bg-blue-950/20',
      iconColor: 'text-blue-600 dark:text-blue-400',
    },
    {
      title: 'Retention Rate',
      value: `${data.stats.retentionRate}%`,
      icon: RefreshCw,
      trend: null,
      bgColor: 'bg-green-50 dark:bg-green-950/20',
      iconColor: 'text-green-600 dark:text-green-400',
    },
    {
      title: 'Churn Rate',
      value: `${data.stats.churnRate}%`,
      icon: TrendingDown,
      trend: null,
      bgColor: 'bg-red-50 dark:bg-red-950/20',
      iconColor: 'text-red-600 dark:text-red-400',
    },
  ];

  const COLORS = ['#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#3b82f6', '#ec4899', '#06b6d4', '#84cc16'];

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {summaryCards.map((card) => (
          <Card key={card.title}>
            <CardContent className="p-4 flex items-center gap-3">
              <div className={`flex size-10 items-center justify-center rounded-lg ${card.bgColor}`}>
                <card.icon className={`size-5 ${card.iconColor}`} />
              </div>
              <div className="flex-1">
                <p className="text-xs text-muted-foreground">{card.title}</p>
                <div className="flex items-center gap-2">
                  <p className="text-xl font-bold">{card.value}</p>
                  {card.trend !== null && card.trend !== 0 && (
                    <span className={`flex items-center text-xs font-medium ${card.trend > 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {card.trend > 0 ? <TrendingUp className="size-3 mr-0.5" /> : <TrendingDown className="size-3 mr-0.5" />}
                      {Math.abs(card.trend)}%
                    </span>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Customer Growth Chart */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Customer Growth</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={data.customerGrowth}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))' }}
                />
                <Line type="monotone" dataKey="total" stroke="#10b981" strokeWidth={2} name="Total" dot={{ r: 4 }} />
                <Line type="monotone" dataKey="new" stroke="#3b82f6" strokeWidth={2} name="New" dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Top Customer Groups Pie Chart */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Customer Groups</CardTitle>
          </CardHeader>
          <CardContent>
            {data.groupDistribution.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={data.groupDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={3}
                    dataKey="value"
                    nameKey="name"
                    label={({ name, value }) => `${name}: ${value}`}
                  >
                    {data.groupDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color || COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
                <Users className="size-10 mb-2" />
                <p className="text-sm">No groups data yet</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* LTV Distribution */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Lifetime Value Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-5">
            {data.ltvDistribution.map((item) => (
              <div key={item.range} className="rounded-lg border p-3 text-center">
                <p className="text-xs text-muted-foreground">{item.range}</p>
                <p className="text-lg font-bold">{item.count}</p>
                <p className="text-xs text-muted-foreground">customers</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default CustomerAnalytics;
