'use client';

import { Rocket, CheckCircle2, AlertTriangle, Clock, Server, Gauge, ArrowUpRight, TrendingUp } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';

const UPTIME_DATA = [
  { time: '00:00', uptime: 99.95 }, { time: '04:00', uptime: 99.98 },
  { time: '08:00', uptime: 99.92 }, { time: '12:00', uptime: 99.99 },
  { time: '16:00', uptime: 99.97 }, { time: '20:00', uptime: 99.94 },
  { time: 'Now', uptime: 99.96 },
];

const DEPLOY_DATA = [
  { week: 'W1', success: 8, failed: 1 }, { week: 'W2', success: 12, failed: 0 },
  { week: 'W3', success: 6, failed: 2 }, { week: 'W4', success: 15, failed: 1 },
];

export function DevOpsOverview() {
  const [loading, setLoading] = useState(true);
  useEffect(() => { setTimeout(() => setLoading(false), 400); }, []);

  if (loading) return <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 w-full" />)}</div>;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card><CardContent className="flex items-center gap-3 p-4"><CheckCircle2 className="size-8 text-emerald-500" /><div><p className="text-sm text-muted-foreground">System Uptime</p><p className="text-2xl font-bold">99.96%</p></div></CardContent></Card>
        <Card><CardContent className="flex items-center gap-3 p-4"><Rocket className="size-8 text-blue-500" /><div><p className="text-sm text-muted-foreground">Deployments (30d)</p><p className="text-2xl font-bold">41</p></div></CardContent></Card>
        <Card><CardContent className="flex items-center gap-3 p-4"><AlertTriangle className="size-8 text-amber-500" /><div><p className="text-sm text-muted-foreground">Active Alerts</p><p className="text-2xl font-bold">3</p></div></CardContent></Card>
        <Card><CardContent className="flex items-center gap-3 p-4"><Server className="size-8 text-purple-500" /><div><p className="text-sm text-muted-foreground">Services Healthy</p><p className="text-2xl font-bold">8/9</p></div></CardContent></Card>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-base">Uptime Trend</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={UPTIME_DATA}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="time" className="text-xs" tick={{ fontSize: 11 }} />
                <YAxis domain={[99.8, 100]} className="text-xs" tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area type="monotone" dataKey="uptime" stroke="#10b981" fill="#10b98120" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base">Deployment Activity</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={DEPLOY_DATA}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="week" className="text-xs" tick={{ fontSize: 11 }} />
                <YAxis className="text-xs" tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area type="monotone" dataKey="success" stroke="#10b981" fill="#10b98120" strokeWidth={2} />
                <Area type="monotone" dataKey="failed" stroke="#ef4444" fill="#ef444420" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader><CardTitle className="text-base">Service Health</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[
              { name: 'API Gateway', health: 99, status: 'healthy' },
              { name: 'Order Service', health: 98, status: 'healthy' },
              { name: 'Payment Service', health: 95, status: 'degraded' },
              { name: 'Auth Service', health: 99, status: 'healthy' },
              { name: 'Notification Service', health: 97, status: 'healthy' },
            ].map((s) => (
              <div key={s.name} className="flex items-center gap-3">
                <span className="text-sm w-40 truncate">{s.name}</span>
                <Progress value={s.health} className="flex-1 h-2 [&>div]:bg-emerald-500" />
                <span className="text-xs text-muted-foreground w-12 text-right">{s.health}%</span>
                <span className={`size-2 rounded-full ${s.status === 'healthy' ? 'bg-emerald-500' : 'bg-yellow-500'}`} />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default DevOpsOverview;
