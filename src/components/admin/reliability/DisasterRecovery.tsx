'use client';

import { Shield, Clock, CheckCircle, AlertTriangle, RotateCcw } from 'lucide-react';
import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { DR_STATUS_COLORS } from './types';
import type { DRStrategy } from './types';

const DEMO_STRATEGIES: DRStrategy[] = [
  { id: 'dr1', name: 'Primary DB Cluster', rpo: '5 min', rto: '15 min', strategy: 'replication', backupFrequency: 'Continuous', retention: '30 days', lastBackup: '2 min ago', lastTest: '7 days ago', status: 'healthy' },
  { id: 'dr2', name: 'Media Storage', rpo: '1 hour', rto: '2 hours', strategy: 'backup', backupFrequency: 'Hourly', retention: '90 days', lastBackup: '45 min ago', lastTest: '14 days ago', status: 'warning' },
  { id: 'dr3', name: 'API Gateway', rpo: '0 min', rto: '30 sec', strategy: 'active-active', backupFrequency: 'N/A', retention: 'N/A', lastBackup: 'N/A', lastTest: '3 days ago', status: 'healthy' },
  { id: 'dr4', name: 'Search Index', rpo: '15 min', rto: '1 hour', strategy: 'active-passive', backupFrequency: '15 min', retention: '7 days', lastBackup: '10 min ago', lastTest: '21 days ago', status: 'critical' },
];

const TEST_HISTORY = [
  { date: '2025-02-22', strategy: 'Primary DB Cluster', result: 'passed', rto: '12 min', rpo: '3 min' },
  { date: '2025-02-15', strategy: 'API Gateway', result: 'passed', rto: '25 sec', rpo: '0 min' },
  { date: '2025-02-08', strategy: 'Media Storage', result: 'failed', rto: '3.5 hours', rpo: '2 hours' },
];

export function DisasterRecovery() {
  const [strategies, setStrategies] = useState<DRStrategy[]>(DEMO_STRATEGIES);

  function testStrategy(id: string) {
    setStrategies((prev) => prev.map((s) => s.id === id ? { ...s, lastTest: 'Just now' } : s));
  }

  return (
    <div className="space-y-4">
      {/* Status Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card><CardContent className="p-4">
          <div className="flex items-center justify-between mb-1"><span className="text-sm text-muted-foreground">Backup Health</span><CheckCircle className="size-4 text-emerald-600" /></div>
          <div className="text-2xl font-bold text-emerald-600">98%</div>
          <Progress value={98} className="h-1.5 mt-1" />
        </CardContent></Card>
        <Card><CardContent className="p-4">
          <div className="flex items-center justify-between mb-1"><span className="text-sm text-muted-foreground">Avg RPO</span><Clock className="size-4 text-blue-600" /></div>
          <div className="text-2xl font-bold">5 min</div>
        </CardContent></Card>
        <Card><CardContent className="p-4">
          <div className="flex items-center justify-between mb-1"><span className="text-sm text-muted-foreground">Avg RTO</span><Clock className="size-4 text-blue-600" /></div>
          <div className="text-2xl font-bold">15 min</div>
        </CardContent></Card>
        <Card><CardContent className="p-4">
          <div className="flex items-center justify-between mb-1"><span className="text-sm text-muted-foreground">Last Full Test</span><RotateCcw className="size-4 text-amber-600" /></div>
          <div className="text-2xl font-bold text-amber-600">7 days</div>
        </CardContent></Card>
      </div>

      {/* DR Strategies */}
      <Card>
        <CardHeader><CardTitle className="text-base flex items-center gap-2"><Shield className="size-4" />DR Strategies</CardTitle></CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow><TableHead>Name</TableHead><TableHead>Strategy</TableHead><TableHead>RPO</TableHead><TableHead>RTO</TableHead>
                <TableHead className="hidden md:table-cell">Frequency</TableHead><TableHead>Status</TableHead><TableHead>Actions</TableHead></TableRow>
            </TableHeader>
            <TableBody>
              {strategies.map((s) => (
                <TableRow key={s.id}>
                  <TableCell className="font-medium">{s.name}</TableCell>
                  <TableCell><Badge variant="outline" className="text-xs capitalize">{s.strategy.replace('-', '-')}</Badge></TableCell>
                  <TableCell>{s.rpo}</TableCell>
                  <TableCell>{s.rto}</TableCell>
                  <TableCell className="hidden md:table-cell">{s.backupFrequency}</TableCell>
                  <TableCell><Badge className={DR_STATUS_COLORS[s.status]}>{s.status}</Badge></TableCell>
                  <TableCell><Button size="sm" variant="outline" onClick={() => testStrategy(s.id)}><RotateCcw className="size-3 mr-1" />Test</Button></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Test History */}
      <Card>
        <CardHeader><CardTitle className="text-base">Test History</CardTitle></CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow><TableHead>Date</TableHead><TableHead>Strategy</TableHead><TableHead>Result</TableHead><TableHead>Actual RTO</TableHead><TableHead>Actual RPO</TableHead></TableRow></TableHeader>
            <TableBody>
              {TEST_HISTORY.map((t, i) => (
                <TableRow key={i}>
                  <TableCell>{t.date}</TableCell>
                  <TableCell>{t.strategy}</TableCell>
                  <TableCell><Badge className={t.result === 'passed' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300' : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'}>{t.result}</Badge></TableCell>
                  <TableCell>{t.rto}</TableCell>
                  <TableCell>{t.rpo}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

export default DisasterRecovery;
