'use client';

import { Building2, CreditCard, Users, TrendingUp, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import React from 'react';
import { AreaChart, Area, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { formatPriceShort } from '@/lib/utils-ecommerce';

const PIE_COLORS = ['#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4'];

const REVENUE_TREND = [
  { month: 'Jan', mrr: 52000 },
  { month: 'Feb', mrr: 55000 },
  { month: 'Mar', mrr: 58000 },
  { month: 'Apr', mrr: 62000 },
  { month: 'May', mrr: 65000 },
  { month: 'Jun', mrr: 68000 },
];

const PLAN_DISTRIBUTION = [
  { name: 'Free', tenants: 45, color: '#94a3b8' },
  { name: 'Starter', tenants: 30, color: '#10b981' },
  { name: 'Professional', tenants: 18, color: '#f59e0b' },
  { name: 'Business', tenants: 5, color: '#8b5cf6' },
  { name: 'Enterprise', tenants: 2, color: '#ef4444' },
];

interface SaasOverviewProps {
  loading: boolean;
}

export default function SaasOverview({ loading }: SaasOverviewProps) {
  const summaryCards = [
    { label: 'Total Tenants', value: '100', change: 12.5, icon: Building2, color: 'text-emerald-600' },
    { label: 'Active Tenants', value: '85', change: 8.3, icon: Users, color: 'text-teal-600' },
    { label: 'MRR', value: '৳68,000', change: 15.2, icon: CreditCard, color: 'text-amber-600' },
    { label: 'Churn Rate', value: '3.2%', change: -1.5, icon: TrendingUp, color: 'text-rose-600' },
  ];

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {summaryCards.map((card) => (
          <Card key={card.label}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">{card.label}</p>
                <card.icon className={`h-4 w-4 ${card.color}`} />
              </div>
              <p className={`text-2xl font-bold mt-1 ${card.color}`}>{card.value}</p>
              <div className="flex items-center gap-1 mt-1">
                {card.change >= 0 ? (
                  <ArrowUpRight className="h-3 w-3 text-emerald-500" />
                ) : (
                  <ArrowDownRight className="h-3 w-3 text-red-500" />
                )}
                <span className={`text-xs ${card.change >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                  {Math.abs(card.change)}%
                </span>
                <span className="text-xs text-muted-foreground">vs last month</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Revenue Trend */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Revenue Trend (MRR)</CardTitle>
            <CardDescription>Monthly recurring revenue</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={REVENUE_TREND}>
                  <defs>
                    <linearGradient id="mrrGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="month" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                  <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} tickFormatter={(v: number) => `৳${(v / 1000).toFixed(0)}k`} />
                  <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} formatter={(value: number) => [formatPriceShort(value), 'MRR']} />
                  <Area type="monotone" dataKey="mrr" stroke="#10b981" strokeWidth={2} fill="url(#mrrGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Plan Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Plan Distribution</CardTitle>
            <CardDescription>Tenants by subscription plan</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={PLAN_DISTRIBUTION} cx="50%" cy="50%" outerRadius={100} dataKey="tenants" nameKey="name" strokeWidth={2} stroke="hsl(var(--background))" label={({ name, percent }: { name: string; percent: number }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                    {PLAN_DISTRIBUTION.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Stats */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Quick Stats</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="p-3 rounded-lg border">
              <p className="text-sm text-muted-foreground">Avg Revenue/Tenant</p>
              <p className="text-lg font-bold">৳680</p>
            </div>
            <div className="p-3 rounded-lg border">
              <p className="text-sm text-muted-foreground">Trial Conversion</p>
              <p className="text-lg font-bold text-emerald-600">42%</p>
            </div>
            <div className="p-3 rounded-lg border">
              <p className="text-sm text-muted-foreground">Avg Tenant Lifetime</p>
              <p className="text-lg font-bold">14 months</p>
            </div>
            <div className="p-3 rounded-lg border">
              <p className="text-sm text-muted-foreground">Support Tickets</p>
              <p className="text-lg font-bold text-amber-600">12</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
