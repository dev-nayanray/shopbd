'use client';

import {
  ArrowUpRight, Clock,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatCurrency, formatRelativeTime, STAGE_LABELS, STAGE_COLORS } from './types';
import type { CrmDeal, CrmActivity } from './types';

const FUNNEL_COLORS = ['#94a3b8', '#f59e0b', '#06b6d4', '#a855f7', '#10b981', '#ef4444'];

export function CrmOverview() {
  const [loading, setLoading] = useState(true);
  const [pipelineValue, setPipelineValue] = useState(0);
  const [dealsThisMonth, setDealsThisMonth] = useState(0);
  const [winRate, setWinRate] = useState(0);
  const [pipelineByStage, setPipelineByStage] = useState<{ stage: string; value: number; count: number }[]>([]);
  const [recentActivities, setRecentActivities] = useState<CrmActivity[]>([]);

  useEffect(() => { fetchOverview(); }, []);

  async function fetchOverview() {
    setLoading(true);
    try {
      const [dealsRes, activitiesRes] = await Promise.allSettled([
        fetch('/api/crm/deals?limit=100'),
        fetch('/api/crm/activities?limit=5'),
      ]);

      if (dealsRes.status === 'fulfilled' && dealsRes.value.ok) {
        const json = await dealsRes.value.json();
        const deals = json.deals || [];
        const pv = deals.filter((d: CrmDeal) => !['closed_won', 'closed_lost'].includes(d.stage)).reduce((s: number, d: CrmDeal) => s + d.value, 0);
        setPipelineValue(pv);
        setDealsThisMonth(deals.filter((d: CrmDeal) => new Date(d.createdAt).getMonth() === new Date().getMonth()).length);
        const closedWon = deals.filter((d: CrmDeal) => d.stage === 'closed_won').length;
        const totalClosed = deals.filter((d: CrmDeal) => ['closed_won', 'closed_lost'].includes(d.stage)).length;
        setWinRate(totalClosed > 0 ? (closedWon / totalClosed) * 100 : 0);

        const stageOrder = ['qualification', 'needs_analysis', 'proposal', 'negotiation', 'closed_won', 'closed_lost'];
        const stageGroups: Record<string, { value: number; count: number }> = {};
        stageOrder.forEach((s) => { stageGroups[s] = { value: 0, count: 0 }; });
        deals.forEach((d: CrmDeal) => {
          if (!stageGroups[d.stage]) stageGroups[d.stage] = { value: 0, count: 0 };
          stageGroups[d.stage].value += d.value;
          stageGroups[d.stage].count += 1;
        });
        setPipelineByStage(stageOrder.map((stage) => ({
          stage, value: stageGroups[stage]?.value || 0, count: stageGroups[stage]?.count || 0,
        })));
      }

      if (activitiesRes.status === 'fulfilled' && activitiesRes.value.ok) {
        const json = await activitiesRes.value.json();
        setRecentActivities(json.activities || json.data || []);
      }
    } catch { console.error('Failed to fetch CRM overview'); }
    finally { setLoading(false); }
  }

  if (loading) return <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">{Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-32" />)}</div>;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Pipeline Value</CardTitle></CardHeader>
          <CardContent><div className="text-2xl font-bold text-emerald-600">{formatCurrency(pipelineValue)}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Deals This Month</CardTitle></CardHeader>
          <CardContent><div className="text-2xl font-bold">{dealsThisMonth}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Win Rate</CardTitle></CardHeader>
          <CardContent><div className="text-2xl font-bold text-emerald-600">{winRate.toFixed(1)}%</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Active Contacts</CardTitle></CardHeader>
          <CardContent><div className="text-2xl font-bold">—</div></CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Pipeline Visualization</CardTitle></CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={pipelineByStage} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis type="number" tick={{ fontSize: 12 }} tickFormatter={(v) => `৳${(v / 1000).toFixed(0)}k`} />
                <YAxis dataKey="stage" type="category" tick={{ fontSize: 11 }} tickFormatter={(v) => STAGE_LABELS[v] || v} width={110} />
                <Tooltip formatter={(value: number) => formatCurrency(value)} />
                <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                  {pipelineByStage.map((_, i) => <Cell key={i} fill={FUNNEL_COLORS[i % FUNNEL_COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Recent Activities</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {recentActivities.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center p-6">No recent activities</p>
          ) : (
            recentActivities.map((act) => (
              <div key={act.id} className="flex items-start gap-3 p-3 rounded-lg border">
                <div className={`size-8 rounded flex items-center justify-center shrink-0 ${act.type === 'email' ? 'bg-blue-100 text-blue-600' : act.type === 'call' ? 'bg-emerald-100 text-emerald-600' : act.type === 'meeting' ? 'bg-purple-100 text-purple-600' : 'bg-gray-100 text-gray-600'}`}>
                  {act.type === 'email' ? '✉' : act.type === 'call' ? '📞' : act.type === 'meeting' ? '🤝' : '📝'}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium">{act.subject}</p>
                  <p className="text-xs text-muted-foreground">{act.contact ? `${act.contact.firstName} ${act.contact.lastName}` : ''} · {formatRelativeTime(act.createdAt)}</p>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
