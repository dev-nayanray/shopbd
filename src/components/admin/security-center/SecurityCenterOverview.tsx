'use client';

import { Shield, ShieldAlert, Monitor, Activity } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { THREAT_LEVEL_COLORS } from './types';
import type { SecurityDashboard } from './types';

export function SecurityCenterOverview() {
  const [loading, setLoading] = useState(true);
  const [dashboard, setDashboard] = useState<SecurityDashboard | null>(null);

  useEffect(() => { fetchOverview(); }, []);

  async function fetchOverview() {
    setLoading(true);
    try {
      const res = await fetch('/api/security-center/dashboard');
      if (res.ok) setDashboard(await res.json());
    } catch { console.error('Failed to fetch security overview'); }
    finally { setLoading(false); }
  }

  if (loading || !dashboard) return <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-32" />)}</div>;

  const metrics = [
    { label: 'Security Posture', value: `${dashboard.complianceScore}%`, icon: Shield, color: dashboard.complianceScore >= 80 ? 'text-emerald-600' : dashboard.complianceScore >= 60 ? 'text-amber-600' : 'text-red-600', bg: dashboard.complianceScore >= 80 ? 'bg-emerald-50 dark:bg-emerald-950/30' : dashboard.complianceScore >= 60 ? 'bg-amber-50 dark:bg-amber-950/30' : 'bg-red-50 dark:bg-red-950/30' },
    { label: 'Active Threats', value: dashboard.activeThreats, icon: ShieldAlert, color: 'text-red-600', bg: 'bg-red-50 dark:bg-red-950/30' },
    { label: 'Blocked Attacks', value: dashboard.blockedAttacks, icon: Activity, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-950/30' },
    { label: 'Vulnerable Endpoints', value: dashboard.vulnerableEndpoints, icon: Monitor, color: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-950/30' },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m) => (
          <Card key={m.label}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">{m.label}</span>
                <div className={`size-8 rounded-lg ${m.bg} flex items-center justify-center`}>
                  <m.icon className={`size-4 ${m.color}`} />
                </div>
              </div>
              <div className={`text-2xl font-bold ${m.color}`}>{m.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Current Threat Level</CardTitle></CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <div className={`size-20 rounded-full flex items-center justify-center text-2xl font-bold capitalize ${THREAT_LEVEL_COLORS[dashboard.threatLevel]}`}>
              {dashboard.threatLevel}
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Last Scan: {dashboard.lastScanAt ? new Date(dashboard.lastScanAt).toLocaleString() : 'Never'}</p>
              <p className="text-sm text-muted-foreground">Active Sessions: {dashboard.activeSessions ?? 0}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
