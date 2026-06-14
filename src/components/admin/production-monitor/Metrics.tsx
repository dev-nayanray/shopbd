'use client';

import { Cpu, HardDrive, Wifi, Activity, Zap, Clock } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';

const CPU_DATA = [
  { time: '00:00', value: 32 }, { time: '04:00', value: 28 }, { time: '08:00', value: 55 },
  { time: '12:00', value: 72 }, { time: '16:00', value: 68 }, { time: '20:00', value: 45 },
  { time: 'Now', value: 52 },
];

const THROUGHPUT_DATA = [
  { time: '00:00', requests: 1200 }, { time: '04:00', requests: 800 }, { time: '08:00', requests: 3400 },
  { time: '12:00', requests: 5200 }, { time: '16:00', requests: 4800 }, { time: '20:00', requests: 2900 },
  { time: 'Now', requests: 3100 },
];

interface MetricCard {
  label: string; value: string; unit: string; pct: number; icon: React.ElementType; color: string;
}

const METRICS: MetricCard[] = [
  { label: 'CPU Usage', value: '52', unit: '%', pct: 52, icon: Cpu, color: 'emerald' },
  { label: 'Memory', value: '6.4', unit: 'GB / 16 GB', pct: 40, icon: HardDrive, color: 'blue' },
  { label: 'Disk I/O', value: '23', unit: 'MB/s', pct: 23, icon: Activity, color: 'purple' },
  { label: 'Network', value: '145', unit: 'Mbps', pct: 29, icon: Wifi, color: 'amber' },
  { label: 'Response Time', value: '124', unit: 'ms avg', pct: 0, icon: Clock, color: 'emerald' },
  { label: 'Throughput', value: '3.1K', unit: 'req/s', pct: 0, icon: Zap, color: 'emerald' },
];

export function Metrics() {
  const [loading, setLoading] = useState(true);
  useEffect(() => { setTimeout(() => setLoading(false), 400); }, []);

  if (loading) return <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-28 w-full" />)}</div>;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {METRICS.map(m => {
          const Icon = m.icon;
          return (
            <Card key={m.label}>
              <CardContent className="flex items-center gap-3 p-4">
                <Icon className={`size-8 text-${m.color}-500`} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-muted-foreground">{m.label}</p>
                  <p className="text-xl font-bold">{m.value} <span className="text-xs font-normal text-muted-foreground">{m.unit}</span></p>
                  {m.pct > 0 && <Progress value={m.pct} className="h-1.5 mt-1 [&>div]:bg-emerald-500" />}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-base">CPU Usage Trend</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={CPU_DATA}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="time" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} domain={[0, 100]} />
                <Tooltip formatter={(v: number) => [`${v}%`, 'CPU']} />
                <Area type="monotone" dataKey="value" stroke="#10b981" fill="#10b98120" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base">Request Throughput</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={THROUGHPUT_DATA}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="time" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v: number) => [`${v.toLocaleString()} req/s`, 'Requests']} />
                <Area type="monotone" dataKey="requests" stroke="#3b82f6" fill="#3b82f620" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default Metrics;
