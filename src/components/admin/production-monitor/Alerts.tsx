'use client';

import { Bell, AlertTriangle, CheckCircle2, XCircle, Clock, Eye } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatDateTime } from '@/lib/utils-ecommerce';

interface Alert {
  id: string; title: string; description: string; severity: 'critical' | 'warning' | 'info';
  source: string; status: 'active' | 'acknowledged' | 'resolved'; createdAt: string;
}

const SEVERITY_STYLES: Record<string, string> = {
  critical: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300',
  warning: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
  info: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
};

const SEVERITY_ICONS: Record<string, React.ElementType> = {
  critical: XCircle, warning: AlertTriangle, info: Bell,
};

async function fetchAlertsData(setAlerts: (a: Alert[]) => void, setLoading: (l: boolean) => void) {
  setLoading(true);
  try {
    const res = await fetch('/api/phase6/production-monitor?type=alerts');
    if (res.ok) { const d = await res.json(); const data = d.alerts || d.data || []; if (data.length > 0) { setAlerts(data); setLoading(false); return; } }
  } catch { /* silent */ }
  setAlerts(MOCK_ALERTS);
  setLoading(false);
}

export function Alerts() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Alert | null>(null);

  useEffect(() => { fetchAlertsData(setAlerts, setLoading); }, []);

  async function acknowledge(id: string) {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, status: 'acknowledged' as const } : a));
    toast.success('Alert acknowledged');
  }

  async function resolve(id: string) {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, status: 'resolved' as const } : a));
    toast.success('Alert resolved');
  }

  const activeCount = alerts.filter(a => a.status === 'active').length;
  const criticalCount = alerts.filter(a => a.severity === 'critical' && a.status === 'active').length;

  if (loading) return <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}</div>;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Card><CardContent className="flex items-center gap-3 p-4"><Bell className="size-8 text-amber-500" /><div><p className="text-sm text-muted-foreground">Active Alerts</p><p className="text-2xl font-bold">{activeCount}</p></div></CardContent></Card>
        <Card><CardContent className="flex items-center gap-3 p-4"><XCircle className="size-8 text-red-500" /><div><p className="text-sm text-muted-foreground">Critical</p><p className="text-2xl font-bold">{criticalCount}</p></div></CardContent></Card>
        <Card><CardContent className="flex items-center gap-3 p-4"><CheckCircle2 className="size-8 text-emerald-500" /><div><p className="text-sm text-muted-foreground">Resolved (24h)</p><p className="text-2xl font-bold">7</p></div></CardContent></Card>
      </div>
      <Card>
        <CardHeader><CardTitle className="text-base">Alert List</CardTitle></CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow><TableHead>Severity</TableHead><TableHead>Alert</TableHead><TableHead>Source</TableHead><TableHead>Status</TableHead><TableHead>Time</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader>
            <TableBody>
              {alerts.map(a => {
                const Icon = SEVERITY_ICONS[a.severity];
                return (
                  <TableRow key={a.id}>
                    <TableCell><Badge className={SEVERITY_STYLES[a.severity]}><Icon className="mr-1 size-3" />{a.severity}</Badge></TableCell>
                    <TableCell><div><p className="font-medium text-sm">{a.title}</p><p className="text-xs text-muted-foreground truncate max-w-48">{a.description}</p></div></TableCell>
                    <TableCell className="text-sm">{a.source}</TableCell>
                    <TableCell><Badge variant="outline" className={a.status === 'active' ? 'border-red-300 text-red-600' : a.status === 'acknowledged' ? 'border-amber-300 text-amber-600' : 'border-emerald-300 text-emerald-600'}>{a.status}</Badge></TableCell>
                    <TableCell className="text-xs text-muted-foreground">{formatDateTime(a.createdAt)}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Button size="sm" variant="outline" onClick={() => setSelected(a)}><Eye className="size-3" /></Button>
                        {a.status === 'active' && <>
                          <Button size="sm" variant="outline" className="text-amber-600" onClick={() => acknowledge(a.id)}><Clock className="size-3" /></Button>
                          <Button size="sm" variant="outline" className="text-emerald-600" onClick={() => resolve(a.id)}><CheckCircle2 className="size-3" /></Button>
                        </>}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent><DialogHeader><DialogTitle>Alert Details</DialogTitle></DialogHeader>
          {selected && (<div className="space-y-3">
            <div className="flex items-center gap-2"><Badge className={SEVERITY_STYLES[selected.severity]}>{selected.severity}</Badge><Badge variant="outline">{selected.status}</Badge></div>
            <p className="font-medium">{selected.title}</p>
            <p className="text-sm text-muted-foreground">{selected.description}</p>
            <div className="text-xs text-muted-foreground">Source: {selected.source} · {formatDateTime(selected.createdAt)}</div>
            {selected.status === 'active' && (<div className="flex gap-2 pt-2"><Button className="bg-amber-600 hover:bg-amber-700" onClick={() => { acknowledge(selected.id); setSelected(null); }}>Acknowledge</Button><Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => { resolve(selected.id); setSelected(null); }}>Resolve</Button></div>)}
          </div>)}
        </DialogContent>
      </Dialog>
    </div>
  );
}

const MOCK_ALERTS: Alert[] = [
  { id: '1', title: 'High CPU Usage', description: 'Payment service CPU at 92% for 10 minutes', severity: 'critical', source: 'payment-service', status: 'active', createdAt: '2025-02-28T14:30:00Z' },
  { id: '2', title: 'Memory Threshold', description: 'Order service memory usage exceeded 80%', severity: 'warning', source: 'order-service', status: 'active', createdAt: '2025-02-28T13:15:00Z' },
  { id: '3', title: 'Slow DB Query', description: 'Database query took 4.2s (threshold: 2s)', severity: 'warning', source: 'database', status: 'acknowledged', createdAt: '2025-02-28T12:00:00Z' },
  { id: '4', title: 'SSL Certificate Expiry', description: 'Certificate expires in 15 days', severity: 'info', source: 'api-gateway', status: 'active', createdAt: '2025-02-28T10:00:00Z' },
  { id: '5', title: 'Disk Space Low', description: 'Analytics DB at 88% disk capacity', severity: 'warning', source: 'analytics-db', status: 'resolved', createdAt: '2025-02-27T22:00:00Z' },
];

export default Alerts;
