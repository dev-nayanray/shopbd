'use client';

import { Server, ArrowRightLeft, Heart, Clock, ToggleLeft } from 'lucide-react';
import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { FAILOVER_STATUS_COLORS } from './types';
import type { FailoverConfig } from './types';

const DEMO_FAILOVERS: FailoverConfig[] = [
  { id: 'fo1', name: 'Web App Cluster', primary: 'us-east-1', secondary: 'us-west-2', healthCheckInterval: '10s', autoFailover: true, status: 'healthy', lastFailover: null },
  { id: 'fo2', name: 'Database Primary', primary: 'us-east-1', secondary: 'eu-west-1', healthCheckInterval: '5s', autoFailover: true, status: 'healthy', lastFailover: '2025-01-15' },
  { id: 'fo3', name: 'Cache Layer', primary: 'us-east-1', secondary: 'us-west-2', healthCheckInterval: '15s', autoFailover: false, status: 'degraded', lastFailover: null },
  { id: 'fo4', name: 'CDN Origin', primary: 'us-east-1', secondary: 'ap-southeast-1', healthCheckInterval: '30s', autoFailover: true, status: 'failover-active', lastFailover: '2025-02-28' },
];

const FAILOVER_HISTORY = [
  { date: '2025-02-28', service: 'CDN Origin', direction: 'us-east-1 → ap-southeast-1', reason: 'Primary health check failure', duration: '2h 15m', auto: true },
  { date: '2025-01-15', service: 'Database Primary', direction: 'us-east-1 → eu-west-1', reason: 'Maintenance window', duration: '4h 30m', auto: false },
  { date: '2024-12-20', service: 'Web App Cluster', direction: 'us-east-1 → us-west-2', reason: 'Network partition', duration: '45m', auto: true },
];

export function Failover() {
  const [failovers, setFailovers] = useState<FailoverConfig[]>(DEMO_FAILOVERS);

  function toggleAutoFailover(id: string) {
    setFailovers((prev) => prev.map((f) => f.id === id ? { ...f, autoFailover: !f.autoFailover } : f));
  }

  function triggerManualFailover(id: string) {
    setFailovers((prev) => prev.map((f) => f.id === id ? { ...f, status: 'failover-active' as const, lastFailover: new Date().toISOString().split('T')[0] } : f));
  }

  return (
    <div className="space-y-4">
      {/* Status Summary */}
      <div className="grid grid-cols-3 gap-4">
        <Card><CardContent className="p-4 text-center">
          <Heart className="size-5 text-emerald-600 mx-auto mb-1" />
          <div className="text-2xl font-bold text-emerald-600">{failovers.filter((f) => f.status === 'healthy').length}</div>
          <div className="text-xs text-muted-foreground">Healthy</div>
        </CardContent></Card>
        <Card><CardContent className="p-4 text-center">
          <ArrowRightLeft className="size-5 text-amber-600 mx-auto mb-1" />
          <div className="text-2xl font-bold text-amber-600">{failovers.filter((f) => f.status === 'failover-active').length}</div>
          <div className="text-xs text-muted-foreground">Failover Active</div>
        </CardContent></Card>
        <Card><CardContent className="p-4 text-center">
          <Server className="size-5 text-red-600 mx-auto mb-1" />
          <div className="text-2xl font-bold text-red-600">{failovers.filter((f) => f.status === 'degraded').length}</div>
          <div className="text-xs text-muted-foreground">Degraded</div>
        </CardContent></Card>
      </div>

      {/* Failover Config Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {failovers.map((fo) => (
          <Card key={fo.id}>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2"><Server className="size-4 text-emerald-600" />{fo.name}</CardTitle>
                <Badge className={FAILOVER_STATUS_COLORS[fo.status]}>{fo.status.replace('-', ' ')}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="grid grid-cols-2 gap-2">
                <div><span className="text-muted-foreground">Primary</span><div className="font-semibold">{fo.primary}</div></div>
                <div><span className="text-muted-foreground">Secondary</span><div className="font-semibold">{fo.secondary}</div></div>
                <div><span className="text-muted-foreground">Health Check</span><div className="font-semibold">{fo.healthCheckInterval}</div></div>
                <div><span className="text-muted-foreground">Last Failover</span><div className="font-semibold">{fo.lastFailover ?? 'Never'}</div></div>
              </div>
              <div className="pt-2 border-t flex items-center justify-between">
                <span className="text-muted-foreground flex items-center gap-1"><ToggleLeft className="size-3" />Auto-Failover</span>
                <Switch checked={fo.autoFailover} onCheckedChange={() => toggleAutoFailover(fo.id)} />
              </div>
              {fo.status !== 'failover-active' && (
                <Button size="sm" variant="outline" className="w-full" onClick={() => triggerManualFailover(fo.id)}>
                  <ArrowRightLeft className="size-3 mr-1" />Manual Failover
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Failover History */}
      <Card>
        <CardHeader><CardTitle className="text-base flex items-center gap-2"><Clock className="size-4" />Failover History</CardTitle></CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow><TableHead>Date</TableHead><TableHead>Service</TableHead><TableHead>Direction</TableHead><TableHead className="hidden md:table-cell">Reason</TableHead><TableHead className="hidden lg:table-cell">Duration</TableHead><TableHead>Type</TableHead></TableRow></TableHeader>
            <TableBody>
              {FAILOVER_HISTORY.map((h, i) => (
                <TableRow key={i}>
                  <TableCell>{h.date}</TableCell>
                  <TableCell>{h.service}</TableCell>
                  <TableCell className="font-mono text-xs">{h.direction}</TableCell>
                  <TableCell className="hidden md:table-cell">{h.reason}</TableCell>
                  <TableCell className="hidden lg:table-cell">{h.duration}</TableCell>
                  <TableCell><Badge variant="outline" className="text-xs">{h.auto ? 'Auto' : 'Manual'}</Badge></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

export default Failover;
