'use client';

import {
  CheckCircle2,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatCurrency, formatRelativeTime, STAGE_LABELS, STAGE_COLORS } from './types';
import type { CrmDeal, CrmTask, CrmActivity } from './types';

interface DashboardData {
  pipelineValue: number;
  dealsThisMonth: number;
  winRate: number;
  avgDealSize: number;
  pipelineByStage: { stage: string; value: number; count: number }[];
  recentActivities: CrmActivity[];
  upcomingTasks: CrmTask[];
}

export function CrmDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchDashboard(); }, []);

  async function fetchDashboard() {
    setLoading(true);
    try {
      const [dealsRes, activitiesRes, tasksRes] = await Promise.allSettled([
        fetch('/api/crm/deals?limit=100'),
        fetch('/api/crm/activities?limit=5'),
        fetch('/api/crm/tasks?limit=5&status=pending'),
      ]);

      let deals: CrmDeal[] = [];
      let pipelineByStage: { stage: string; value: number; count: number }[] = [];
      let pipelineValue = 0;
      let dealsThisMonth = 0;
      let closedWon = 0;
      let totalClosed = 0;
      let avgDealSize = 0;

      if (dealsRes.status === 'fulfilled' && dealsRes.value.ok) {
        const json = await dealsRes.value.json();
        deals = json.deals || [];
        pipelineValue = deals.filter((d) => !['closed_won', 'closed_lost'].includes(d.stage)).reduce((sum, d) => sum + d.value, 0);
        dealsThisMonth = deals.filter((d) => new Date(d.createdAt).getMonth() === new Date().getMonth()).length;
        closedWon = deals.filter((d) => d.stage === 'closed_won').length;
        totalClosed = deals.filter((d) => ['closed_won', 'closed_lost'].includes(d.stage)).length;
        avgDealSize = deals.length > 0 ? deals.reduce((sum, d) => sum + d.value, 0) / deals.length : 0;

        const stageGroups: Record<string, { value: number; count: number }> = {};
        const stageOrder = ['qualification', 'needs_analysis', 'proposal', 'negotiation', 'closed_won', 'closed_lost'];
        stageOrder.forEach((s) => { stageGroups[s] = { value: 0, count: 0 }; });
        deals.forEach((d) => {
          if (!stageGroups[d.stage]) stageGroups[d.stage] = { value: 0, count: 0 };
          stageGroups[d.stage].value += d.value;
          stageGroups[d.stage].count += 1;
        });
        pipelineByStage = stageOrder.map((stage) => ({
          stage, value: stageGroups[stage]?.value || 0, count: stageGroups[stage]?.count || 0,
        }));
      }

      let recentActivities: CrmActivity[] = [];
      if (activitiesRes.status === 'fulfilled' && activitiesRes.value.ok) {
        const json = await activitiesRes.value.json();
        recentActivities = json.activities || json.data || [];
      }

      let upcomingTasks: CrmTask[] = [];
      if (tasksRes.status === 'fulfilled' && tasksRes.value.ok) {
        const json = await tasksRes.value.json();
        upcomingTasks = json.tasks || json.data || [];
      }

      setData({
        pipelineValue,
        dealsThisMonth,
        winRate: totalClosed > 0 ? (closedWon / totalClosed) * 100 : 0,
        avgDealSize,
        pipelineByStage,
        recentActivities,
        upcomingTasks,
      });
    } catch { console.error('Failed to fetch CRM dashboard'); }
    finally { setLoading(false); }
  }

  if (loading) return <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">{Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-32" />)}</div>;

  const FUNNEL_COLORS = ['#94a3b8', '#f59e0b', '#06b6d4', '#a855f7', '#10b981', '#ef4444'];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Pipeline Value</CardTitle></CardHeader>
          <CardContent><div className="text-2xl font-bold text-emerald-600">{formatCurrency(data?.pipelineValue || 0)}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Deals This Month</CardTitle></CardHeader>
          <CardContent><div className="text-2xl font-bold">{data?.dealsThisMonth || 0}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Win Rate</CardTitle></CardHeader>
          <CardContent><div className="text-2xl font-bold text-emerald-600">{(data?.winRate || 0).toFixed(1)}%</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Avg Deal Size</CardTitle></CardHeader>
          <CardContent><div className="text-2xl font-bold">{formatCurrency(data?.avgDealSize || 0)}</div></CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Pipeline Funnel</CardTitle></CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.pipelineByStage || []} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis type="number" tick={{ fontSize: 12 }} tickFormatter={(v) => `৳${(v / 1000).toFixed(0)}k`} />
                <YAxis dataKey="stage" type="category" tick={{ fontSize: 11 }} tickFormatter={(v) => STAGE_LABELS[v] || v} width={110} />
                <Tooltip formatter={(value: number) => formatCurrency(value)} />
                <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                  {(data?.pipelineByStage || []).map((_, i) => <Cell key={i} fill={FUNNEL_COLORS[i % FUNNEL_COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle className="text-base">Activity Feed</CardTitle></CardHeader>
          <CardContent className="space-y-3 max-h-96 overflow-y-auto">
            {data?.recentActivities?.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center p-6">No recent activities</p>
            ) : (
              data?.recentActivities?.map((act) => (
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

        <Card>
          <CardHeader><CardTitle className="text-base">Upcoming Tasks</CardTitle></CardHeader>
          <CardContent className="space-y-3 max-h-96 overflow-y-auto">
            {data?.upcomingTasks?.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center p-6">No upcoming tasks</p>
            ) : (
              data?.upcomingTasks?.map((task) => (
                <div key={task.id} className="flex items-center justify-between p-3 rounded-lg border">
                  <div>
                    <p className="text-sm font-medium">{task.title}</p>
                    <p className="text-xs text-muted-foreground">{task.dueDate ? `Due: ${new Date(task.dueDate).toLocaleDateString()}` : 'No due date'}</p>
                  </div>
                  <Badge variant="outline" className={task.priority === 'urgent' ? 'bg-red-50 text-red-700 border-red-200' : task.priority === 'high' ? 'bg-orange-50 text-orange-700 border-orange-200' : ''}>
                    {task.priority}
                  </Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
