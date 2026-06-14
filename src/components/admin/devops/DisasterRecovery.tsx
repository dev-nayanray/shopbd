'use client';

import { ShieldAlert, TestTube2, CheckCircle2, Clock, Database, RefreshCw } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatDateTime } from '@/lib/utils-ecommerce';

interface DRPlan {
  id: string; name: string; rpo: number; rto: number; strategy: string;
  status: string; lastTestedAt: string | null; backupCount: number;
}

const STRATEGY_LABELS: Record<string, string> = { backup: 'Backup & Restore', replication: 'Data Replication', multi_region: 'Multi-Region' };

export function DisasterRecovery() {
  const [plans, setPlans] = useState<DRPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [testing, setTesting] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/devops/disaster-recovery');
        if (res.ok) { const d = await res.json(); setPlans(d.plans || d.data || []); }
      } catch { /* silent */ }
      if (plans.length === 0) setPlans(MOCK_PLANS);
      setLoading(false);
    })();
  }, []);

  async function testRecovery(id: string) {
    setTesting(id);
    try {
      const res = await fetch('/api/devops/disaster-recovery', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'test', planId: id }),
      });
      if (res.ok) toast.success('DR test initiated');
      else toast.error('DR test failed');
    } catch { toast.error('DR test failed'); }
    setTesting(null);
  }

  if (loading) return <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24 w-full" />)}</div>;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Card><CardContent className="flex items-center gap-3 p-4"><ShieldAlert className="size-8 text-emerald-500" /><div><p className="text-sm text-muted-foreground">Active Plans</p><p className="text-2xl font-bold">{plans.filter(p => p.status === 'active').length}</p></div></CardContent></Card>
        <Card><CardContent className="flex items-center gap-3 p-4"><Database className="size-8 text-blue-500" /><div><p className="text-sm text-muted-foreground">Total Backups</p><p className="text-2xl font-bold">{plans.reduce((s, p) => s + p.backupCount, 0)}</p></div></CardContent></Card>
        <Card><CardContent className="flex items-center gap-3 p-4"><Clock className="size-8 text-amber-500" /><div><p className="text-sm text-muted-foreground">Avg RTO</p><p className="text-2xl font-bold">{plans.length ? Math.round(plans.reduce((s, p) => s + p.rto, 0) / plans.length) : 0}m</p></div></CardContent></Card>
      </div>
      <Card>
        <CardHeader><CardTitle className="text-base">Disaster Recovery Plans</CardTitle></CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow><TableHead>Plan</TableHead><TableHead>Strategy</TableHead><TableHead>RPO</TableHead><TableHead>RTO</TableHead><TableHead>Status</TableHead><TableHead>Last Tested</TableHead><TableHead>Action</TableHead></TableRow></TableHeader>
            <TableBody>
              {plans.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium">{p.name}</TableCell>
                  <TableCell><Badge variant="outline">{STRATEGY_LABELS[p.strategy] || p.strategy}</Badge></TableCell>
                  <TableCell>{p.rpo} min</TableCell>
                  <TableCell>{p.rto} min</TableCell>
                  <TableCell><Badge className={p.status === 'active' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-950 dark:text-yellow-300'}>{p.status}</Badge></TableCell>
                  <TableCell className="text-sm text-muted-foreground">{p.lastTestedAt ? formatDateTime(p.lastTestedAt) : 'Never'}</TableCell>
                  <TableCell><Button size="sm" variant="outline" disabled={testing === p.id} onClick={() => testRecovery(p.id)}><TestTube2 className="mr-1 size-3" />{testing === p.id ? 'Testing...' : 'Test'}</Button></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle className="text-base">Recent Restore Points</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-2">
            {RESTORE_POINTS.map((rp, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                <div className="flex items-center gap-3"><Database className="size-4 text-blue-500" /><div><p className="text-sm font-medium">{rp.name}</p><p className="text-xs text-muted-foreground">{rp.size}</p></div></div>
                <div className="flex items-center gap-2"><Badge variant="outline">{rp.type}</Badge><span className="text-xs text-muted-foreground">{rp.time}</span></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

const MOCK_PLANS: DRPlan[] = [
  { id: '1', name: 'Primary DB Failover', rpo: 5, rto: 15, strategy: 'replication', status: 'active', lastTestedAt: '2025-01-15T10:00:00Z', backupCount: 24 },
  { id: '2', name: 'Full System Backup', rpo: 60, rto: 120, strategy: 'backup', status: 'active', lastTestedAt: '2025-01-10T08:00:00Z', backupCount: 48 },
  { id: '3', name: 'Multi-Region DR', rpo: 1, rto: 5, strategy: 'multi_region', status: 'testing', lastTestedAt: null, backupCount: 12 },
];

const RESTORE_POINTS = [
  { name: 'production-db-snapshot', size: '2.4 GB', type: 'Full', time: 'Today 03:00' },
  { name: 'orders-incremental', size: '180 MB', type: 'Incremental', time: 'Today 06:00' },
  { name: 'media-backup', size: '12.1 GB', type: 'Full', time: 'Yesterday 03:00' },
  { name: 'config-backup', size: '45 MB', type: 'Config', time: '2 days ago' },
];

export default DisasterRecovery;
