'use client';

import { Shield, ShieldAlert, Activity, Users, Monitor, Wifi } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { THREAT_LEVEL_COLORS } from './types';
import type { SecurityDashboard } from './types';

export function SecurityDashboardTab() {
  const [loading, setLoading] = useState(true);
  const [dashboard, setDashboard] = useState<SecurityDashboard | null>(null);
  const [threatTrend, setThreatTrend] = useState<{ date: string; threats: number; blocked: number }[]>([]);

  useEffect(() => { fetchDashboard(); }, []);

  async function fetchDashboard() {
    setLoading(true);
    try {
      const res = await fetch('/api/security-center/dashboard');
      if (res.ok) {
        const json = await res.json();
        setDashboard(json);
      }
    } catch { console.error('Failed to fetch security dashboard'); }
    finally { setLoading(false); }
  }

  useEffect(() => {
    setThreatTrend([
      { date: 'Mon', threats: 3, blocked: 12 },
      { date: 'Tue', threats: 5, blocked: 18 },
      { date: 'Wed', threats: 2, blocked: 8 },
      { date: 'Thu', threats: 7, blocked: 24 },
      { date: 'Fri', threats: 4, blocked: 15 },
      { date: 'Sat', threats: 1, blocked: 5 },
      { date: 'Sun', threats: 2, blocked: 9 },
    ]);
  }, []);

  if (loading || !dashboard) return <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">{Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-32" />)}</div>;

  const threatLevel = dashboard.threatLevel || 'low';

  return (
    <div className="space-y-4">
      <Card className={`border-2 ${threatLevel === 'critical' ? 'border-red-500' : threatLevel === 'high' ? 'border-orange-500' : threatLevel === 'medium' ? 'border-amber-500' : 'border-emerald-500'}`}>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className={`size-16 rounded-full flex items-center justify-center ${THREAT_LEVEL_COLORS[threatLevel]}`}>
                {threatLevel === 'critical' || threatLevel === 'high' ? <ShieldAlert className="size-8" /> : <Shield className="size-8" />}
              </div>
              <div>
                <h3 className="text-lg font-semibold">Threat Level</h3>
                <p className={`text-3xl font-bold capitalize ${threatLevel === 'critical' ? 'text-red-600' : threatLevel === 'high' ? 'text-orange-600' : threatLevel === 'medium' ? 'text-amber-600' : 'text-emerald-600'}`}>{threatLevel}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Compliance Score</p>
              <p className="text-2xl font-bold">{dashboard.complianceScore}%</p>
              <Progress value={dashboard.complianceScore} className="w-32 mt-1" />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Active Threats</span>
              <Activity className="size-4 text-red-500" />
            </div>
            <div className="text-2xl font-bold text-red-600">{dashboard.activeThreats}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Blocked Attacks</span>
              <Shield className="size-4 text-emerald-500" />
            </div>
            <div className="text-2xl font-bold text-emerald-600">{dashboard.blockedAttacks}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Vulnerable Endpoints</span>
              <Wifi className="size-4 text-amber-500" />
            </div>
            <div className="text-2xl font-bold text-amber-600">{dashboard.vulnerableEndpoints}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Active Sessions</span>
              <Monitor className="size-4 text-cyan-500" />
            </div>
            <div className="text-2xl font-bold">{dashboard.activeSessions ?? 0}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Threat Trend (7 days)</CardTitle></CardHeader>
        <CardContent>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={threatTrend}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area type="monotone" dataKey="threats" stroke="#ef4444" fill="#ef4444" fillOpacity={0.15} name="Active Threats" />
                <Area type="monotone" dataKey="blocked" stroke="#10b981" fill="#10b981" fillOpacity={0.15} name="Blocked" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Top Affected Resources</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {['API Gateway', 'Admin Panel', 'Payment Service', 'User Auth'].map((resource, i) => (
            <div key={resource} className="flex items-center justify-between p-3 rounded-lg border">
              <div className="flex items-center gap-3">
                <div className={`size-8 rounded flex items-center justify-center text-xs font-bold ${i === 0 ? 'bg-red-100 text-red-700 dark:bg-red-950/30 dark:text-red-300' : i === 1 ? 'bg-orange-100 text-orange-700 dark:bg-orange-950/30 dark:text-orange-300' : 'bg-amber-100 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300'}`}>
                  {i + 1}
                </div>
                <span className="text-sm font-medium">{resource}</span>
              </div>
              <div className="text-right">
                <span className="text-sm font-semibold">{[12, 8, 5, 3][i]} events</span>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
