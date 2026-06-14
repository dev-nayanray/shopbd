'use client';

import { Puzzle, Star, Download, Handshake, DollarSign, TrendingUp } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, Cell } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

const REVENUE_DATA = [
  { month: 'Sep', revenue: 42000 }, { month: 'Oct', revenue: 51000 },
  { month: 'Nov', revenue: 48000 }, { month: 'Dec', revenue: 63000 },
  { month: 'Jan', revenue: 57000 }, { month: 'Feb', revenue: 69000 },
];

const CAT_DIST = [
  { category: 'Payment', count: 12, color: '#3b82f6' },
  { category: 'Shipping', count: 8, color: '#8b5cf6' },
  { category: 'Marketing', count: 15, color: '#ec4899' },
  { category: 'Analytics', count: 6, color: '#10b981' },
  { category: 'Integration', count: 10, color: '#f59e0b' },
  { category: 'Theme', count: 9, color: '#6366f1' },
];

export function PlatformMarketOverview() {
  const [loading, setLoading] = useState(true);
  useEffect(() => { setTimeout(() => setLoading(false), 400); }, []);

  if (loading) return <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 w-full" />)}</div>;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card><CardContent className="flex items-center gap-3 p-4"><Puzzle className="size-8 text-emerald-500" /><div><p className="text-sm text-muted-foreground">Extensions</p><p className="text-2xl font-bold">60</p></div></CardContent></Card>
        <Card><CardContent className="flex items-center gap-3 p-4"><Handshake className="size-8 text-blue-500" /><div><p className="text-sm text-muted-foreground">Partners</p><p className="text-2xl font-bold">24</p></div></CardContent></Card>
        <Card><CardContent className="flex items-center gap-3 p-4"><DollarSign className="size-8 text-amber-500" /><div><p className="text-sm text-muted-foreground">Market Revenue</p><p className="text-2xl font-bold">৳69K</p></div></CardContent></Card>
        <Card><CardContent className="flex items-center gap-3 p-4"><Download className="size-8 text-purple-500" /><div><p className="text-sm text-muted-foreground">Total Installs</p><p className="text-2xl font-bold">13.3K</p></div></CardContent></Card>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-base">Marketplace Revenue</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={REVENUE_DATA}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v: number) => [`৳${v.toLocaleString()}`, 'Revenue']} />
                <Bar dataKey="revenue" radius={[4, 4, 0, 0]}>
                  {REVENUE_DATA.map((_, i) => <Cell key={i} fill="#10b981" />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base">Extension Categories</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={CAT_DIST} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis dataKey="category" type="category" tick={{ fontSize: 11 }} width={80} />
                <Tooltip />
                <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                  {CAT_DIST.map((d, i) => <Cell key={i} fill={d.color} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default PlatformMarketOverview;
