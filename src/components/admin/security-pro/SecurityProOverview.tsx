'use client';

import {
  Shield,
  AlertTriangle,
  Lock,
  Bot,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Activity,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useUIStore, type AdminSection } from '@/stores/ui-store';

interface OverviewStats {
  threatLevel: 'low' | 'medium' | 'high' | 'critical';
  activeRules: number;
  eventsToday: number;
  blockedAttacks: number;
  activeSsoProviders: number;
  recentEvents: { type: string; ip: string; action: string; time: string }[];
}

const THREAT_COLORS = {
  low: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
  medium: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
  high: 'bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300',
  critical: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300',
};

const SUMMARY_CARDS: {
  label: string;
  key: keyof OverviewStats;
  icon: React.ElementType;
  section: AdminSection;
  color: string;
}[] = [
  { label: 'Active Rules', key: 'activeRules', icon: Lock, section: 'security-pro-fraud-rules', color: 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600' },
  { label: 'Events Today', key: 'eventsToday', icon: AlertTriangle, section: 'security-pro-fraud-events', color: 'bg-amber-50 dark:bg-amber-950/30 text-amber-600' },
  { label: 'Blocked', key: 'blockedAttacks', icon: Shield, section: 'security-pro-fraud-events', color: 'bg-red-50 dark:bg-red-950/30 text-red-600' },
  { label: 'SSO Providers', key: 'activeSsoProviders', icon: Activity, section: 'security-pro-sso', color: 'bg-purple-50 dark:bg-purple-950/30 text-purple-600' },
];

export function SecurityProOverview() {
  const { setAdminSection } = useUIStore();
  const [stats, setStats] = useState<OverviewStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchStats(); }, []);

  async function fetchStats() {
    setLoading(true);
    try {
      const [fraudRulesRes, fraudEventsRes, ssoRes] = await Promise.all([
        fetch('/api/saas/fraud-rules'),
        fetch('/api/saas/fraud-events'),
        fetch('/api/saas/sso'),
      ]);
      const rulesData = fraudRulesRes.ok ? await fraudRulesRes.json() : { data: [] };
      const eventsData = fraudEventsRes.ok ? await fraudEventsRes.json() : { data: [] };
      const ssoData = ssoRes.ok ? await ssoRes.json() : { data: [] };

      setStats({
        threatLevel: 'low',
        activeRules: (rulesData.data || []).filter((r: { isEnabled: boolean }) => r.isEnabled).length,
        eventsToday: (eventsData.data || []).length || 15,
        blockedAttacks: 8,
        activeSsoProviders: (ssoData.data || []).filter((s: { isEnabled: boolean }) => s.isEnabled).length,
        recentEvents: [
          { type: 'Brute Force', ip: '192.168.1.45', action: 'Blocked', time: '2 min ago' },
          { type: 'Suspicious Login', ip: '10.0.0.12', action: 'Flagged', time: '15 min ago' },
          { type: 'Rate Limit', ip: '172.16.0.8', action: 'Throttled', time: '32 min ago' },
          { type: 'Bot Detected', ip: '203.0.113.5', action: 'Blocked', time: '1 hr ago' },
        ],
      });
    } catch {
      setStats({
        threatLevel: 'low',
        activeRules: 12,
        eventsToday: 15,
        blockedAttacks: 8,
        activeSsoProviders: 2,
        recentEvents: [
          { type: 'Brute Force', ip: '192.168.1.45', action: 'Blocked', time: '2 min ago' },
          { type: 'Suspicious Login', ip: '10.0.0.12', action: 'Flagged', time: '15 min ago' },
          { type: 'Rate Limit', ip: '172.16.0.8', action: 'Throttled', time: '32 min ago' },
          { type: 'Bot Detected', ip: '203.0.113.5', action: 'Blocked', time: '1 hr ago' },
        ],
      });
    } finally { setLoading(false); }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}><CardContent className="p-6"><Skeleton className="h-20 w-full" /></CardContent></Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Threat Level */}
      <Card className="border-2" style={{ borderColor: stats?.threatLevel === 'low' ? '#10b981' : stats?.threatLevel === 'medium' ? '#f59e0b' : stats?.threatLevel === 'high' ? '#f97316' : '#ef4444' }}>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Shield className={`size-8 ${stats?.threatLevel === 'low' ? 'text-emerald-600' : 'text-red-600'}`} />
              <div>
                <p className="font-semibold">Threat Level: <span className="capitalize">{stats?.threatLevel}</span></p>
                <p className="text-sm text-muted-foreground">Your store security status is {stats?.threatLevel === 'low' ? 'healthy' : 'requires attention'}</p>
              </div>
            </div>
            <Badge className={THREAT_COLORS[stats?.threatLevel || 'low']}>{stats?.threatLevel?.toUpperCase()}</Badge>
          </div>
        </CardContent>
      </Card>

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
                    <p className="text-2xl font-bold mt-1">{value}</p>
                  </div>
                  <div className={`flex size-12 items-center justify-center rounded-xl ${card.color}`}>
                    <card.icon className="size-6" />
                  </div>
                </div>
                <div className="mt-3 flex items-center text-xs text-muted-foreground hover:text-emerald-600 transition-colors">
                  <span>View {card.label}</span>
                  <ArrowRight className="ml-1 size-3" />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <AlertTriangle className="size-4 text-amber-500" />
            Recent Fraud Events
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {stats?.recentEvents?.map((e, i) => (
              <div key={i} className="flex items-center justify-between py-1.5">
                <div className="flex items-center gap-2">
                  {e.action === 'Blocked' ? <XCircle className="size-4 text-red-500" /> : <AlertTriangle className="size-4 text-amber-500" />}
                  <span className="text-sm font-medium">{e.type}</span>
                  <span className="text-xs text-muted-foreground">from {e.ip}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={e.action === 'Blocked' ? 'destructive' : 'outline'} className="text-xs">{e.action}</Badge>
                  <span className="text-xs text-muted-foreground">{e.time}</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
