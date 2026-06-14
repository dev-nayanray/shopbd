'use client';

import { Server, Cpu, HardDrive, Database, Cloud, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

interface InfraItem {
  id: string; name: string; type: string; environment: string;
  status: string; cpu: number; memory: number; disk: number;
  version: string; lastApplied: string | null;
}

export function Infrastructure() {
  const [items, setItems] = useState<InfraItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/devops/infrastructure');
        if (res.ok) { const d = await res.json(); setItems(d.configs || d.data || []); }
      } catch { /* silent */ }
      if (items.length === 0) setItems(MOCK_INFRA);
      setLoading(false);
    })();
  }, []);

  const healthColor = (v: number) => v > 80 ? 'text-red-500' : v > 60 ? 'text-yellow-500' : 'text-emerald-500';
  const progressColor = (v: number) => v > 80 ? '[&>div]:bg-red-500' : v > 60 ? '[&>div]:bg-yellow-500' : '[&>div]:bg-emerald-500';

  if (loading) return <div className="grid gap-4 md:grid-cols-2">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-40 w-full" />)}</div>;

  const totalCpu = items.reduce((s, i) => s + i.cpu, 0) / (items.length || 1);
  const totalMem = items.reduce((s, i) => s + i.memory, 0) / (items.length || 1);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Card><CardContent className="flex items-center gap-3 p-4"><Cpu className={`size-8 ${healthColor(totalCpu)}`} /><div><p className="text-sm text-muted-foreground">Avg CPU</p><p className={`text-2xl font-bold ${healthColor(totalCpu)}`}>{totalCpu.toFixed(1)}%</p></div></CardContent></Card>
        <Card><CardContent className="flex items-center gap-3 p-4"><HardDrive className={`size-8 ${healthColor(totalMem)}`} /><div><p className="text-sm text-muted-foreground">Avg Memory</p><p className={`text-2xl font-bold ${healthColor(totalMem)}`}>{totalMem.toFixed(1)}%</p></div></CardContent></Card>
        <Card><CardContent className="flex items-center gap-3 p-4"><Server className="size-8 text-emerald-500" /><div><p className="text-sm text-muted-foreground">Services</p><p className="text-2xl font-bold">{items.length}</p></div></CardContent></Card>
      </div>
      <Card>
        <CardHeader><CardTitle className="text-base">Server Infrastructure</CardTitle></CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow><TableHead>Service</TableHead><TableHead>Type</TableHead><TableHead>Env</TableHead><TableHead>Status</TableHead><TableHead>CPU</TableHead><TableHead>Memory</TableHead><TableHead>Disk</TableHead></TableRow></TableHeader>
            <TableBody>
              {items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium flex items-center gap-2">
                    {item.type === 'kubernetes' ? <Cloud className="size-4 text-blue-500" /> : <Database className="size-4 text-purple-500" />}
                    {item.name}
                  </TableCell>
                  <TableCell><Badge variant="outline" className="capitalize">{item.type}</Badge></TableCell>
                  <TableCell><Badge variant="outline">{item.environment}</Badge></TableCell>
                  <TableCell><Badge className={item.status === 'healthy' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300'}>{item.status}</Badge></TableCell>
                  <TableCell><div className="flex items-center gap-2"><Progress value={item.cpu} className={`w-16 h-2 ${progressColor(item.cpu)}`} /><span className={`text-xs ${healthColor(item.cpu)}`}>{item.cpu}%</span></div></TableCell>
                  <TableCell><div className="flex items-center gap-2"><Progress value={item.memory} className={`w-16 h-2 ${progressColor(item.memory)}`} /><span className={`text-xs ${healthColor(item.memory)}`}>{item.memory}%</span></div></TableCell>
                  <TableCell><div className="flex items-center gap-2"><Progress value={item.disk} className={`w-16 h-2 ${progressColor(item.disk)}`} /><span className={`text-xs ${healthColor(item.disk)}`}>{item.disk}%</span></div></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

const MOCK_INFRA: InfraItem[] = [
  { id: '1', name: 'api-gateway', type: 'kubernetes', environment: 'production', status: 'healthy', cpu: 45, memory: 62, disk: 30, version: '1.28', lastApplied: null },
  { id: '2', name: 'order-service', type: 'docker', environment: 'production', status: 'healthy', cpu: 68, memory: 75, disk: 45, version: '2.1', lastApplied: null },
  { id: '3', name: 'payment-service', type: 'kubernetes', environment: 'production', status: 'degraded', cpu: 85, memory: 88, disk: 55, version: '1.28', lastApplied: null },
  { id: '4', name: 'analytics-db', type: 'terraform', environment: 'staging', status: 'healthy', cpu: 32, memory: 48, disk: 22, version: '3.0', lastApplied: null },
  { id: '5', name: 'cache-redis', type: 'helm', environment: 'production', status: 'healthy', cpu: 22, memory: 55, disk: 12, version: '7.2', lastApplied: null },
];

export default Infrastructure;
