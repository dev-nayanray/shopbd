'use client';

import { DollarSign, TrendingUp, TrendingDown, Wallet } from 'lucide-react';
import React from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const trendData = [
  { month: 'Jan', revenue: 3200000, expenses: 1800000 },
  { month: 'Feb', revenue: 3500000, expenses: 1900000 },
  { month: 'Mar', revenue: 3800000, expenses: 1750000 },
  { month: 'Apr', revenue: 4100000, expenses: 1820000 },
  { month: 'May', revenue: 4350000, expenses: 1900000 },
  { month: 'Jun', revenue: 4420000, expenses: 1930000 },
];

const fmt = (v: number) => `৳${(v / 100000).toFixed(1)}L`;

const cards = [
  { title: 'Revenue', value: '৳44.2L', change: '+4.2%', up: true, icon: DollarSign, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-950/30' },
  { title: 'Expenses', value: '৳19.3L', change: '+1.6%', up: false, icon: TrendingDown, color: 'text-red-600', bg: 'bg-red-50 dark:bg-red-950/30' },
  { title: 'Net Income', value: '৳24.9L', change: '+6.1%', up: true, icon: TrendingUp, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-950/30' },
  { title: 'Cash Balance', value: '৳1.28Cr', change: '+3.4%', up: true, icon: Wallet, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-950/30' },
];

export function FinanceOverview() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => (
          <Card key={c.title}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">{c.title}</p>
                  <p className="text-xl font-bold mt-1">{c.value}</p>
                  <span className={`text-xs font-medium ${c.up ? 'text-emerald-600' : 'text-red-600'}`}>
                    {c.change}
                  </span>
                </div>
                <div className={`size-10 rounded-lg flex items-center justify-center ${c.bg}`}>
                  <c.icon className={`size-5 ${c.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Revenue vs Expenses Trend</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tickFormatter={(v) => fmt(v)} tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v: number) => fmt(v)} />
                <Area type="monotone" dataKey="revenue" stroke="#059669" fill="#059669" fillOpacity={0.15} strokeWidth={2} />
                <Area type="monotone" dataKey="expenses" stroke="#ef4444" fill="#ef4444" fillOpacity={0.1} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default FinanceOverview;
