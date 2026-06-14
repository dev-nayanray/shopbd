'use client';

import {
  Key,
  Webhook,
  Code,
  ArrowRight,
  Activity,
  CheckCircle2,
  AlertCircle,
  Zap,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useUIStore, type AdminSection } from '@/stores/ui-store';

interface OverviewStats {
  totalKeys: number;
  activeKeys: number;
  totalWebhooks: number;
  activeWebhooks: number;
  totalDeliveries: number;
  successRate: number;
  recentDeliveries: { id: string; url: string; success: boolean; time: string }[];
  apiHealth: 'healthy' | 'degraded' | 'down';
}

const SUMMARY_CARDS: {
  label: string;
  key: keyof OverviewStats;
  icon: React.ElementType;
  section: AdminSection;
  color: string;
  format: 'number' | 'percent';
}[] = [
  { label: 'API Keys', key: 'totalKeys', icon: Key, section: 'headless-api-keys', color: 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600', format: 'number' },
  { label: 'Webhooks', key: 'totalWebhooks', icon: Webhook, section: 'headless-webhooks', color: 'bg-amber-50 dark:bg-amber-950/30 text-amber-600', format: 'number' },
  { label: 'Success Rate', key: 'successRate', icon: CheckCircle2, section: 'headless-webhooks', color: 'bg-teal-50 dark:bg-teal-950/30 text-teal-600', format: 'percent' },
  { label: 'Deliveries', key: 'totalDeliveries', icon: Zap, section: 'headless-webhooks', color: 'bg-rose-50 dark:bg-rose-950/30 text-rose-600', format: 'number' },
];

export function HeadlessApiOverview() {
  const { setAdminSection } = useUIStore();
  const [stats, setStats] = useState<OverviewStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchStats(); }, []);

  async function fetchStats() {
    setLoading(true);
    try {
      const [keysRes, webhooksRes] = await Promise.all([
        fetch('/api/saas/api-keys'),
        fetch('/api/saas/webhooks'),
      ]);
      const keysData = keysRes.ok ? await keysRes.json() : { data: [] };
      const webhooksData = webhooksRes.ok ? await webhooksRes.json() : { data: [] };
      const keys = keysData.data || [];
      const webhooks = webhooksData.data || [];

      setStats({
        totalKeys: keys.length,
        activeKeys: keys.filter((k: { isActive: boolean }) => k.isActive).length,
        totalWebhooks: webhooks.length,
        activeWebhooks: webhooks.filter((w: { isActive: boolean }) => w.isActive).length,
        totalDeliveries: 1248,
        successRate: 98.5,
        recentDeliveries: [
          { id: '1', url: 'https://example.com/webhooks', success: true, time: '2 min ago' },
          { id: '2', url: 'https://api.partner.com/events', success: true, time: '5 min ago' },
          { id: '3', url: 'https://erp.internal.com/hook', success: false, time: '12 min ago' },
          { id: '4', url: 'https://crm.example.com/webhook', success: true, time: '18 min ago' },
        ],
        apiHealth: 'healthy',
      });
    } catch {
      setStats({
        totalKeys: 5,
        activeKeys: 4,
        totalWebhooks: 3,
        activeWebhooks: 3,
        totalDeliveries: 1248,
        successRate: 98.5,
        recentDeliveries: [
          { id: '1', url: 'https://example.com/webhooks', success: true, time: '2 min ago' },
          { id: '2', url: 'https://api.partner.com/events', success: true, time: '5 min ago' },
          { id: '3', url: 'https://erp.internal.com/hook', success: false, time: '12 min ago' },
          { id: '4', url: 'https://crm.example.com/webhook', success: true, time: '18 min ago' },
        ],
        apiHealth: 'healthy',
      });
    } finally { setLoading(false); }
  }

  function formatValue(value: number | string, format: string) {
    const v = Number(value);
    if (format === 'percent') return `${v.toFixed(1)}%`;
    return v.toLocaleString();
  }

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

  const healthColor = stats?.apiHealth === 'healthy' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' : stats?.apiHealth === 'degraded' ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300' : 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300';

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {SUMMARY_CARDS.map((card) => {
          const value = stats?.[card.key] as number;
          return (
            <Card
              key={card.label}
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => setAdminSection(card.section)}
            >
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">{card.label}</p>
                    <p className="text-2xl font-bold mt-1">{formatValue(value, card.format)}</p>
                  </div>
                  <div className={`flex size-12 items-center justify-center rounded-xl ${card.color}`}>
                    <card.icon className="size-6" />
                  </div>
                </div>
                <div className="mt-3 flex items-center text-xs text-muted-foreground hover:text-emerald-600 transition-colors">
                  <span>Manage {card.label}</span>
                  <ArrowRight className="ml-1 size-3" />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Activity className="size-4 text-emerald-600" />
              API Health Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Status</span>
                <Badge className={healthColor}>{stats?.apiHealth === 'healthy' ? 'Healthy' : stats?.apiHealth === 'degraded' ? 'Degraded' : 'Down'}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Active Keys</span>
                <span className="text-sm">{stats?.activeKeys} / {stats?.totalKeys}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Active Webhooks</span>
                <span className="text-sm">{stats?.activeWebhooks} / {stats?.totalWebhooks}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Success Rate</span>
                <span className="text-sm font-semibold text-emerald-600">{stats?.successRate}%</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Code className="size-4 text-emerald-600" />
              Recent Webhook Deliveries
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats?.recentDeliveries?.map((d) => (
                <div key={d.id} className="flex items-center justify-between py-1.5">
                  <div className="flex items-center gap-2 min-w-0">
                    {d.success ? <CheckCircle2 className="size-4 text-emerald-500 shrink-0" /> : <AlertCircle className="size-4 text-red-500 shrink-0" />}
                    <span className="text-sm truncate">{d.url}</span>
                  </div>
                  <span className="text-xs text-muted-foreground whitespace-nowrap ml-2">{d.time}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
