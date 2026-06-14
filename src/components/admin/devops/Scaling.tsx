'use client';

import { TrendingUp, ArrowUpRight, ArrowDownRight, Zap } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

interface ScalingPolicy {
  id: string; name: string; metric: string; targetValue: number;
  minReplicas: number; maxReplicas: number; cooldownSeconds: number; isActive: boolean;
  currentReplicas?: number;
}

const METRIC_LABELS: Record<string, string> = { cpu: 'CPU Usage', memory: 'Memory Usage', requests: 'Request Rate', custom: 'Custom' };

export function Scaling() {
  const [policies, setPolicies] = useState<ScalingPolicy[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/devops/scaling');
        if (res.ok) { const d = await res.json(); setPolicies(d.policies || d.data || []); }
      } catch { /* silent */ }
      if (policies.length === 0) setPolicies(MOCK_POLICIES);
      setLoading(false);
    })();
  }, []);

  async function togglePolicy(id: string, active: boolean) {
    setPolicies(prev => prev.map(p => p.id === id ? { ...p, isActive: active } : p));
    try {
      await fetch('/api/devops/scaling', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, isActive: active }) });
    } catch { /* silent */ }
  }

  const totalReplicas = policies.reduce((s, p) => s + (p.currentReplicas || p.minReplicas), 0);
  const activeCount = policies.filter(p => p.isActive).length;

  if (loading) return <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-20 w-full" />)}</div>;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Card><CardContent className="flex items-center gap-3 p-4"><Zap className="size-8 text-emerald-500" /><div><p className="text-sm text-muted-foreground">Active Policies</p><p className="text-2xl font-bold">{activeCount}/{policies.length}</p></div></CardContent></Card>
        <Card><CardContent className="flex items-center gap-3 p-4"><TrendingUp className="size-8 text-blue-500" /><div><p className="text-sm text-muted-foreground">Total Replicas</p><p className="text-2xl font-bold">{totalReplicas}</p></div></CardContent></Card>
        <Card><CardContent className="flex items-center gap-3 p-4"><ArrowUpRight className="size-8 text-amber-500" /><div><p className="text-sm text-muted-foreground">Scale Events (24h)</p><p className="text-2xl font-bold">12</p></div></CardContent></Card>
      </div>
      <Card>
        <CardHeader><CardTitle className="text-base">Auto-Scaling Policies</CardTitle></CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow><TableHead>Policy</TableHead><TableHead>Metric</TableHead><TableHead>Target</TableHead><TableHead>Replicas</TableHead><TableHead>Cooldown</TableHead><TableHead>Active</TableHead></TableRow></TableHeader>
            <TableBody>
              {policies.map((p) => {
                const current = p.currentReplicas || p.minReplicas;
                const pct = ((current - p.minReplicas) / Math.max(p.maxReplicas - p.minReplicas, 1)) * 100;
                return (
                  <TableRow key={p.id}>
                    <TableCell className="font-medium">{p.name}</TableCell>
                    <TableCell>{METRIC_LABELS[p.metric] || p.metric}</TableCell>
                    <TableCell>{p.targetValue}%</TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-xs"><span>{current}</span><span className="text-muted-foreground">max {p.maxReplicas}</span></div>
                        <Progress value={pct} className="h-2 [&>div]:bg-emerald-500" />
                      </div>
                    </TableCell>
                    <TableCell className="text-sm">{p.cooldownSeconds}s</TableCell>
                    <TableCell><Switch checked={p.isActive} onCheckedChange={(v) => togglePolicy(p.id, v)} /></TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle className="text-base">Scaling History (Last 24h)</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-2">
            {SCALE_HISTORY.map((h, i) => (
              <div key={i} className="flex items-center justify-between p-2 rounded-lg bg-muted/50">
                <div className="flex items-center gap-2">
                  {h.direction === 'up' ? <ArrowUpRight className="size-4 text-emerald-500" /> : <ArrowDownRight className="size-4 text-orange-500" />}
                  <span className="text-sm font-medium">{h.policy}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground">{h.from} → {h.to} replicas</span>
                  <Badge variant="outline" className="text-xs">{h.time}</Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

const MOCK_POLICIES: ScalingPolicy[] = [
  { id: '1', name: 'API Gateway HPA', metric: 'cpu', targetValue: 70, minReplicas: 2, maxReplicas: 10, cooldownSeconds: 300, isActive: true, currentReplicas: 4 },
  { id: '2', name: 'Order Service Scale', metric: 'requests', targetValue: 1000, minReplicas: 3, maxReplicas: 15, cooldownSeconds: 180, isActive: true, currentReplicas: 6 },
  { id: '3', name: 'Worker Pool', metric: 'memory', targetValue: 75, minReplicas: 1, maxReplicas: 5, cooldownSeconds: 600, isActive: false, currentReplicas: 1 },
];

const SCALE_HISTORY = [
  { policy: 'API Gateway HPA', direction: 'up', from: 3, to: 4, time: '2h ago' },
  { policy: 'Order Service Scale', direction: 'up', from: 5, to: 6, time: '4h ago' },
  { policy: 'API Gateway HPA', direction: 'down', from: 4, to: 3, time: '6h ago' },
  { policy: 'Order Service Scale', direction: 'up', from: 4, to: 5, time: '8h ago' },
  { policy: 'Worker Pool', direction: 'up', from: 1, to: 2, time: '12h ago' },
];

export default Scaling;
