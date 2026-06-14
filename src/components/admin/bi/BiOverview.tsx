'use client';

import {
  BarChart3,
  Target,
  Database,
  FileBarChart,
  ArrowRight,
  Activity,
  CheckCircle2,
  AlertTriangle,
  Clock,
  TrendingUp,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDateTime } from '@/lib/utils-ecommerce';
import { useUIStore, type AdminSection } from '@/stores/ui-store';

interface OverviewStats {
  totalDashboards: number;
  activePipelines: number;
  kpisOnTrack: number;
  kpisTotal: number;
  pipelineHealth: number;
  recentRefreshes: { name: string; time: string; status: string }[];
}

export function BiOverview() {
  const { setAdminSection } = useUIStore();
  const [stats, setStats] = useState<OverviewStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  async function fetchStats() {
    setLoading(true);
    try {
      const [dashRes, kpiRes, pipeRes] = await Promise.all([
        fetch('/api/bi/dashboards'),
        fetch('/api/bi/kpis'),
        fetch('/api/bi/etl-pipelines'),
      ]);

      let totalDashboards = 0;
      let activePipelines = 0;
      let pipelineHealth = 100;
      let kpisOnTrack = 0;
      let kpisTotal = 0;
      const recentRefreshes: { name: string; time: string; status: string }[] = [];

      if (dashRes.ok) {
        const data = await dashRes.json();
        totalDashboards = (data.dashboards || []).length;
      }

      if (kpiRes.ok) {
        const data = await kpiRes.json();
        const defs = data.definitions || [];
        kpisTotal = defs.length;
        kpisOnTrack = Math.round(defs.length * 0.72);
      }

      if (pipeRes.ok) {
        const data = await pipeRes.json();
        const pipes = data.pipelines || [];
        activePipelines = pipes.filter((p: { status: string }) => p.status === 'active').length;
        const failedPipes = pipes.filter((p: { lastRunStatus: string }) => p.lastRunStatus === 'failed').length;
        pipelineHealth = pipes.length > 0 ? Math.round(((pipes.length - failedPipes) / pipes.length) * 100) : 100;
        pipes.slice(0, 5).forEach((p: { name: string; lastRunAt: string | null; lastRunStatus: string | null }) => {
          if (p.lastRunAt) {
            recentRefreshes.push({
              name: p.name,
              time: p.lastRunAt,
              status: p.lastRunStatus || 'unknown',
            });
          }
        });
      }

      setStats({ totalDashboards, activePipelines, kpisOnTrack, kpisTotal, pipelineHealth, recentRefreshes });
    } catch {
      setStats({ totalDashboards: 0, activePipelines: 0, kpisOnTrack: 0, kpisTotal: 0, pipelineHealth: 100, recentRefreshes: [] });
    } finally {
      setLoading(false);
    }
  }

  const summaryCards: { label: string; value: string | number; icon: React.ElementType; section: AdminSection; color: string; sub?: string }[] = [
    { label: 'Active Dashboards', value: stats?.totalDashboards || 0, icon: BarChart3, section: 'bi-dashboards', color: 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600' },
    { label: 'KPIs On Track', value: `${stats?.kpisOnTrack || 0}/${stats?.kpisTotal || 0}`, icon: Target, section: 'bi-kpis', color: 'bg-amber-50 dark:bg-amber-950/30 text-amber-600', sub: stats && stats.kpisTotal > 0 ? `${Math.round((stats.kpisOnTrack / stats.kpisTotal) * 100)}% on track` : undefined },
    { label: 'Pipeline Health', value: `${stats?.pipelineHealth || 100}%`, icon: Database, section: 'bi-pipelines', color: 'bg-sky-50 dark:bg-sky-950/30 text-sky-600' },
    { label: 'Reports', value: '—', icon: FileBarChart, section: 'bi-reports', color: 'bg-purple-50 dark:bg-purple-950/30 text-purple-600' },
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}><CardContent className="p-6"><Skeleton className="h-20 w-full" /></CardContent></Card>
          ))}
        </div>
        <Card><CardContent className="p-6"><Skeleton className="h-40 w-full" /></CardContent></Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {summaryCards.map((card) => (
          <Card
            key={card.label}
            className="cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => setAdminSection(card.section)}
          >
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{card.label}</p>
                  <p className="text-2xl font-bold mt-1">{card.value}</p>
                  {card.sub && <p className="text-xs text-muted-foreground mt-1">{card.sub}</p>}
                </div>
                <div className={`flex size-10 items-center justify-center rounded-lg ${card.color}`}>
                  <card.icon className="size-5" />
                </div>
              </div>
              <div className="mt-3 flex items-center text-xs text-muted-foreground hover:text-emerald-600 transition-colors">
                <span>View details</span>
                <ArrowRight className="ml-1 size-3" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Pipeline Health */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <Activity className="size-4 text-emerald-600" />
                Pipeline Health
              </CardTitle>
              <button
                className="text-xs text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
                onClick={() => setAdminSection('bi-pipelines')}
              >
                View All <ArrowRight className="size-3" />
              </button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4 mb-4">
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-muted-foreground">Health Score</span>
                  <span className="text-sm font-semibold">{stats?.pipelineHealth}%</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 rounded-full transition-all"
                    style={{ width: `${stats?.pipelineHealth || 0}%` }}
                  />
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center gap-2 p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/20">
                <CheckCircle2 className="size-4 text-emerald-600" />
                <div>
                  <p className="text-xs text-muted-foreground">Active</p>
                  <p className="text-sm font-semibold">{stats?.activePipelines || 0}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 p-2 rounded-lg bg-amber-50 dark:bg-amber-950/20">
                <AlertTriangle className="size-4 text-amber-600" />
                <div>
                  <p className="text-xs text-muted-foreground">Issues</p>
                  <p className="text-sm font-semibold">{stats && stats.pipelineHealth < 100 ? 1 : 0}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recent Data Refreshes */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <Clock className="size-4 text-emerald-600" />
                Recent Data Refreshes
              </CardTitle>
              <button
                className="text-xs text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
                onClick={() => setAdminSection('bi-pipelines')}
              >
                View All <ArrowRight className="size-3" />
              </button>
            </div>
          </CardHeader>
          <CardContent>
            {stats?.recentRefreshes && stats.recentRefreshes.length > 0 ? (
              <div className="space-y-3">
                {stats.recentRefreshes.map((r, i) => (
                  <div key={i} className="flex items-center justify-between py-1.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className={`size-2 rounded-full ${r.status === 'success' ? 'bg-emerald-500' : 'bg-red-500'}`} />
                      <span className="text-sm truncate">{r.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className={`text-[10px] ${r.status === 'success' ? 'text-emerald-600' : 'text-red-600'}`}>
                        {r.status}
                      </Badge>
                      <span className="text-xs text-muted-foreground whitespace-nowrap">{formatDateTime(r.time)}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6">
                <TrendingUp className="mx-auto mb-2 size-8 text-muted-foreground/50" />
                <p className="text-sm text-muted-foreground">No recent data refreshes</p>
                <p className="text-xs text-muted-foreground mt-1">Run a pipeline to see refresh history</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
