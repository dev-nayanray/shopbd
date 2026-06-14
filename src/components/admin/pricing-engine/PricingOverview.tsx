'use client';

import { DollarSign, Users, CreditCard, TrendingUp } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip, Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

const MRR_DATA = [
  { month: 'Sep', mrr: 890000 }, { month: 'Oct', mrr: 945000 },
  { month: 'Nov', mrr: 1010000 }, { month: 'Dec', mrr: 1080000 },
  { month: 'Jan', mrr: 1150000 }, { month: 'Feb', mrr: 1230000 },
];

const PLAN_DIST = [
  { name: 'Free', count: 1240, color: '#9ca3af' },
  { name: 'Starter', count: 856, color: '#3b82f6' },
  { name: 'Growth', count: 432, color: '#10b981' },
  { name: 'Pro', count: 187, color: '#f59e0b' },
  { name: 'Enterprise', count: 23, color: '#8b5cf6' },
];

export function PricingOverview() {
  const [loading, setLoading] = useState(true);
  useEffect(() => { setTimeout(() => setLoading(false), 400); }, []);

  if (loading) return <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 w-full" />)}</div>;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card><CardContent className="flex items-center gap-3 p-4"><DollarSign className="size-8 text-emerald-500" /><div><p className="text-sm text-muted-foreground">MRR</p><p className="text-2xl font-bold">৳12.3L</p><p className="text-xs text-emerald-600 flex items-center gap-1"><TrendingUp className="size-3" />+7.2%</p></div></CardContent></Card>
        <Card><CardContent className="flex items-center gap-3 p-4"><Users className="size-8 text-blue-500" /><div><p className="text-sm text-muted-foreground">Subscribers</p><p className="text-2xl font-bold">2,738</p><p className="text-xs text-emerald-600">+89 this month</p></div></CardContent></Card>
        <Card><CardContent className="flex items-center gap-3 p-4"><CreditCard className="size-8 text-amber-500" /><div><p className="text-sm text-muted-foreground">ARPU</p><p className="text-2xl font-bold">৳449</p></div></CardContent></Card>
        <Card><CardContent className="flex items-center gap-3 p-4"><TrendingUp className="size-8 text-purple-500" /><div><p className="text-sm text-muted-foreground">Churn Rate</p><p className="text-2xl font-bold">2.1%</p><p className="text-xs text-emerald-600">↓ 0.3%</p></div></CardContent></Card>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-base">MRR Trend</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={MRR_DATA}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `৳${(v / 100000).toFixed(1)}L`} />
                <Tooltip formatter={(v: number) => [`৳${v.toLocaleString()}`, 'MRR']} />
                <Area type="monotone" dataKey="mrr" stroke="#10b981" fill="#10b98120" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base">Plan Distribution</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={PLAN_DIST} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="count" nameKey="name" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                  {PLAN_DIST.map((d, i) => <Cell key={i} fill={d.color} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default PricingOverview;
