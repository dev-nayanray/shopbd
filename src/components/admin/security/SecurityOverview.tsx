'use client';

import {
  Shield,
  AlertTriangle,
  ArrowRight,
  AlertOctagon,
  User,
  XCircle,
  CheckCircle2,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDateTime } from '@/lib/utils-ecommerce';
import { useUIStore, type AdminSection } from '@/stores/ui-store';
import type { SecurityEvent, AuditLog } from './types';

interface SecurityStats {
  totalEvents: number;
  critical: number;
  usersOnline: number;
  failedLoginsToday: number;
  severityDistribution: { severity: string; count: number; color: string }[];
  recentCritical: SecurityEvent[];
}

export function SecurityOverview() {
  const { setAdminSection } = useUIStore();
  const [stats, setStats] = useState<SecurityStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  async function fetchStats() {
    setLoading(true);
    try {
      const [eventsRes, logsRes] = await Promise.all([
        fetch('/api/admin/security-events?limit=50'),
        fetch('/api/admin/audit-logs?action=login&limit=20'),
      ]);

      let events: SecurityEvent[] = [];
      let logs: AuditLog[] = [];

      if (eventsRes.ok) {
        const json = await eventsRes.json();
        events = json.data?.events || json.data || [];
      }
      if (logsRes.ok) {
        const json = await logsRes.json();
        logs = json.data || [];
      }

      const critical = events.filter((e) => e.severity === 'critical' && !e.resolved).length;
      const failedLogins = logs.filter((l) => l.action === 'login_failed' || l.action === 'failed_login').length;
      const severityMap: Record<string, { count: number; color: string }> = {};
      events.forEach((e) => {
        if (!severityMap[e.severity]) {
          const colorMap: Record<string, string> = {
            critical: 'bg-red-500',
            high: 'bg-orange-500',
            medium: 'bg-amber-500',
            low: 'bg-emerald-500',
          };
          severityMap[e.severity] = { count: 0, color: colorMap[e.severity] || 'bg-gray-400' };
        }
        severityMap[e.severity].count++;
      });

      setStats({
        totalEvents: events.length,
        critical,
        usersOnline: new Set(logs.filter((l) => l.action === 'login').map((l) => l.userId).filter(Boolean)).size,
        failedLoginsToday: failedLogins,
        severityDistribution: Object.entries(severityMap).map(([severity, data]) => ({ severity, ...data })),
        recentCritical: events.filter((e) => e.severity === 'critical' || e.severity === 'high').slice(0, 5),
      });
    } catch {
      setStats({
        totalEvents: 0, critical: 0, usersOnline: 0, failedLoginsToday: 0,
        severityDistribution: [], recentCritical: [],
      });
    } finally {
      setLoading(false);
    }
  }

  const summaryCards: { label: string; value: string | number; icon: React.ElementType; section: AdminSection; color: string; alert?: boolean }[] = [
    { label: 'Total Events', value: stats?.totalEvents || 0, icon: Shield, section: 'security-events', color: 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600' },
    { label: 'Critical', value: stats?.critical || 0, icon: AlertOctagon, section: 'security-events', color: 'bg-red-50 dark:bg-red-950/30 text-red-600', alert: true },
    { label: 'Users Online', value: stats?.usersOnline || 0, icon: User, section: 'security-login-monitor', color: 'bg-amber-50 dark:bg-amber-950/30 text-amber-600' },
    { label: 'Failed Logins Today', value: stats?.failedLoginsToday || 0, icon: XCircle, section: 'security-login-monitor', color: 'bg-orange-50 dark:bg-orange-950/30 text-orange-600' },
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
            className={`cursor-pointer hover:shadow-md transition-shadow ${card.alert && (card.value as number) > 0 ? 'border-red-200 dark:border-red-900/50' : ''}`}
            onClick={() => setAdminSection(card.section)}
          >
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{card.label}</p>
                  <p className={`text-2xl font-bold mt-1 ${card.alert && (card.value as number) > 0 ? 'text-red-600' : ''}`}>{card.value}</p>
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
        {/* Event Severity Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <AlertTriangle className="size-4 text-emerald-600" />
              Event Severity Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            {stats?.severityDistribution && stats.severityDistribution.length > 0 ? (
              <div className="space-y-3">
                {stats.severityDistribution.map((item) => (
                  <div key={item.severity} className="flex items-center gap-3">
                    <div className={`size-3 rounded-full ${item.color}`} />
                    <span className="text-sm capitalize flex-1">{item.severity}</span>
                    <span className="text-sm font-medium">{item.count}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6">
                <CheckCircle2 className="mx-auto mb-2 size-8 text-emerald-500" />
                <p className="text-sm text-muted-foreground">All clear — no security events</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Critical Events */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <AlertOctagon className="size-4 text-red-600" />
                Recent Critical Events
              </CardTitle>
              <button
                className="text-xs text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
                onClick={() => setAdminSection('security-events')}
              >
                View All <ArrowRight className="size-3" />
              </button>
            </div>
          </CardHeader>
          <CardContent>
            {stats?.recentCritical && stats.recentCritical.length > 0 ? (
              <div className="space-y-3">
                {stats.recentCritical.map((event) => (
                  <div key={event.id} className="flex items-center justify-between py-1.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className={`size-2 rounded-full ${event.severity === 'critical' ? 'bg-red-500' : 'bg-orange-500'}`} />
                      <span className="text-sm truncate capitalize">{event.type?.replace(/_/g, ' ')}</span>
                    </div>
                    <span className="text-xs text-muted-foreground whitespace-nowrap">{formatDateTime(event.createdAt)}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">No critical events</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
