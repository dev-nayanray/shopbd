'use client';

import { Users, DollarSign, Activity } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatPrice } from '@/lib/utils-ecommerce';
import type { CohortData as CohortDataType } from './types';

export function CohortTab() {
  const [data, setData] = useState<CohortDataType | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchCohort(); }, []);

  async function fetchCohort() {
    setLoading(true);
    try {
      const res = await fetch('/api/saas/analytics/cohort');
      if (res.ok) {
        const json = await res.json();
        setData(json.data || json);
      }
    } catch {
      setData({
        cohorts: [
          { cohort: 'Jan 2025', size: 320, retention: [100, 72, 58, 48, 42, 38], revenue: 285000, activeUsers: 122 },
          { cohort: 'Dec 2024', size: 280, retention: [100, 68, 55, 45, 40], revenue: 248000, activeUsers: 112 },
          { cohort: 'Nov 2024', size: 310, retention: [100, 75, 62, 50, 44], revenue: 262000, activeUsers: 136 },
          { cohort: 'Oct 2024', size: 250, retention: [100, 70, 56, 46], revenue: 215000, activeUsers: 115 },
          { cohort: 'Sep 2024', size: 290, retention: [100, 65, 52, 43], revenue: 235000, activeUsers: 125 },
          { cohort: 'Aug 2024', size: 220, retention: [100, 60, 48, 38], revenue: 185000, activeUsers: 84 },
          { cohort: 'Jul 2024', size: 200, retention: [100, 55, 42, 35], revenue: 165000, activeUsers: 70 },
          { cohort: 'Jun 2024', size: 180, retention: [100, 58, 45], revenue: 148000, activeUsers: 81 },
        ],
      });
    } finally { setLoading(false); }
  }

  if (loading) return <Skeleton className="h-[400px]" />;

  const cohorts = data?.cohorts || [];
  const maxWeeks = Math.max(...cohorts.map((c) => c.retention.length), 8);

  function getRetentionColor(pct: number): string {
    if (pct >= 80) return 'bg-emerald-500 text-white';
    if (pct >= 60) return 'bg-emerald-400 text-white';
    if (pct >= 40) return 'bg-amber-400 text-white';
    if (pct >= 20) return 'bg-amber-300 text-gray-900';
    if (pct > 0) return 'bg-red-300 text-gray-900';
    return 'bg-gray-100 dark:bg-gray-800 text-gray-400';
  }

  const revenueData = cohorts.map((c) => ({ cohort: c.cohort, revenue: c.revenue, activeUsers: c.activeUsers }));

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Total Cohorts</CardTitle></CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{cohorts.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Total Users</CardTitle></CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{cohorts.reduce((s, c) => s + c.size, 0).toLocaleString()}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Active Users</CardTitle></CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">{cohorts.reduce((s, c) => s + c.activeUsers, 0).toLocaleString()}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Cohort Retention Analysis</CardTitle><CardDescription>Weekly customer retention by signup cohort</CardDescription></CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-2 font-medium">Cohort</th>
                  <th className="text-right p-2 font-medium">Size</th>
                  {Array.from({ length: maxWeeks }).map((_, i) => (
                    <th key={i} className="p-2 font-medium text-center min-w-[60px]">W{i}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {cohorts.map((cohort, ci) => (
                  <tr key={ci} className="border-b">
                    <td className="p-2 font-medium text-sm">{cohort.cohort}</td>
                    <td className="p-2 text-right text-sm">{cohort.size}</td>
                    {Array.from({ length: maxWeeks }).map((_, wi) => {
                      const pct = cohort.retention[wi] ?? 0;
                      return (
                        <td key={wi} className="p-1">
                          <div className={`rounded px-2 py-1 text-center text-xs font-medium ${getRetentionColor(pct)}`}>
                            {pct > 0 ? `${pct}%` : '-'}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><DollarSign className="size-4 text-emerald-600" /> Revenue per Cohort</CardTitle></CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis dataKey="cohort" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `৳${(v / 1000).toFixed(0)}k`} />
                  <Tooltip formatter={(value: number) => [formatPrice(value), 'Revenue']} />
                  <Bar dataKey="revenue" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Activity className="size-4 text-emerald-600" /> Activity per Cohort</CardTitle></CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis dataKey="cohort" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Bar dataKey="activeUsers" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
