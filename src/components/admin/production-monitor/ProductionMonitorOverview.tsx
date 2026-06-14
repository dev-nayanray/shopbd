'use client';

import { Activity, CheckCircle2, AlertTriangle, XCircle, Server, Clock, Wifi } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

const STATUS_DATA = [
  { time: '00:00', uptime: 100 }, { time: '04:00', uptime: 100 },
  { time: '08:00', uptime: 99.8 }, { time: '12:00', uptime: 100 },
  { time: '16:00', uptime: 99.9 }, { time: '20:00', uptime: 100 },
  { time: 'Now', uptime: 100 },
];

const SERVICES = [
  { name: 'API Gateway', status: 'healthy', responseTime: 45, uptime: 99.99 },
  { name: 'Order Service', status: 'healthy', responseTime: 89, uptime: 99.97 },
  { name: 'Payment Service', status: 'degraded', responseTime: 320, uptime: 99.85 },
  { name: 'Auth Service', status: 'healthy', responseTime: 35, uptime: 99.99 },
  { name: 'Product Service', status: 'healthy', responseTime: 62, uptime: 99.98 },
  { name: 'Notification Service', status: 'healthy', responseTime: 55, uptime: 99.96 },
  { name: 'Search Engine', status: 'healthy', responseTime: 120, uptime: 99.94 },
  { name: 'Database Primary', status: 'healthy', responseTime: 15, uptime: 99.99 },
  { name: 'Cache Layer', status: 'down', responseTime: 0, uptime: 98.5 },
];

const STATUS_ICONS: Record<string, React.ElementType> = { healthy: CheckCircle2, degraded: AlertTriangle, down: XCircle };
const STATUS_STYLES: Record<string, string> = { healthy: 'text-emerald-500', degraded: 'text-amber-500', down: 'text-red-500' };

export function ProductionMonitorOverview() {
  const [loading, setLoading] = useState(true);
  useEffect(() => { setTimeout(() => setLoading(false), 400); }, []);

  if (loading) return <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 w-full" />)}</div>;

  const healthyCount = SERVICES.filter(s => s.status === 'healthy').length;
  const activeIncidents = SERVICES.filter(s => s.status !== 'healthy').length;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card><CardContent className="flex items-center gap-3 p-4"><Activity className="size-8 text-emerald-500" /><div><p className="text-sm text-muted-foreground">System Status</p><p className="text-2xl font-bold text-emerald-600">Operational</p></div></CardContent></Card>
        <Card><CardContent className="flex items-center gap-3 p-4"><CheckCircle2 className="size-8 text-blue-500" /><div><p className="text-sm text-muted-foreground">Services Healthy</p><p className="text-2xl font-bold">{healthyCount}/{SERVICES.length}</p></div></CardContent></Card>
        <Card><CardContent className="flex items-center gap-3 p-4"><AlertTriangle className="size-8 text-amber-500" /><div><p className="text-sm text-muted-foreground">Active Incidents</p><p className="text-2xl font-bold">{activeIncidents}</p></div></CardContent></Card>
        <Card><CardContent className="flex items-center gap-3 p-4"><Clock className="size-8 text-purple-500" /><div><p className="text-sm text-muted-foreground">Uptime (30d)</p><p className="text-2xl font-bold">99.96%</p></div></CardContent></Card>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Uptime Trend (24h)</CardTitle></CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={STATUS_DATA}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis dataKey="time" tick={{ fontSize: 11 }} />
              <YAxis domain={[99, 100.1]} tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v: number) => [`${v}%`, 'Uptime']} />
              <Area type="monotone" dataKey="uptime" stroke="#10b981" fill="#10b98120" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Service Health</CardTitle></CardHeader>
        <CardContent>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map(s => {
              const Icon = STATUS_ICONS[s.status];
              return (
                <div key={s.name} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                  <Icon className={`size-5 ${STATUS_STYLES[s.status]}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{s.name}</p>
                    <p className="text-xs text-muted-foreground">{s.responseTime > 0 ? `${s.responseTime}ms · ${s.uptime}%` : 'Unreachable'}</p>
                  </div>
                  <Badge className={s.status === 'healthy' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' : s.status === 'degraded' ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300' : 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300'}>{s.status}</Badge>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Recent Incidents</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-2">
            {[
              { title: 'Cache Layer Outage', severity: 'critical', time: '15 min ago', status: 'active' },
              { title: 'Payment Service Latency', severity: 'warning', time: '1 hour ago', status: 'monitoring' },
              { title: 'Search Index Delay', severity: 'info', time: '3 hours ago', status: 'resolved' },
            ].map((inc, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                <div className="flex items-center gap-2">
                  <span className={`size-2 rounded-full ${inc.severity === 'critical' ? 'bg-red-500' : inc.severity === 'warning' ? 'bg-amber-500' : 'bg-blue-500'}`} />
                  <span className="text-sm font-medium">{inc.title}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs">{inc.status}</Badge>
                  <span className="text-xs text-muted-foreground">{inc.time}</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default ProductionMonitorOverview;
