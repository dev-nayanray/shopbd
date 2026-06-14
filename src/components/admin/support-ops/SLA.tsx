'use client';

import { Clock, CheckCircle, AlertTriangle, Settings } from 'lucide-react';
import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import type { SLAConfig } from './types';

const DEMO_SLA: SLAConfig[] = [
  { id: 'sla-1', priority: 'critical', responseTime: 15, resolutionTime: 120, escalationAfter: 30, businessHoursOnly: false },
  { id: 'sla-2', priority: 'high', responseTime: 60, resolutionTime: 480, escalationAfter: 120, businessHoursOnly: false },
  { id: 'sla-3', priority: 'medium', responseTime: 240, resolutionTime: 1440, escalationAfter: 480, businessHoursOnly: true },
  { id: 'sla-4', priority: 'low', responseTime: 480, resolutionTime: 2880, escalationAfter: 1440, businessHoursOnly: true },
];

const complianceData = { overall: 94, critical: 98, high: 95, medium: 91, low: 88 };

function fmt(mins: number): string {
  return mins >= 60 ? `${Math.floor(mins / 60)}h ${mins % 60}m` : `${mins}m`;
}

export function SLA() {
  const [configs, setConfigs] = useState<SLAConfig[]>(DEMO_SLA);
  const [editing, setEditing] = useState<string | null>(null);

  function updateConfig(id: string, field: keyof SLAConfig, value: number | boolean) {
    setConfigs((prev) => prev.map((c) => c.id === id ? { ...c, [field]: value } : c));
  }

  return (
    <div className="space-y-6">
      {/* Compliance Chart */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <Card><CardContent className="p-4">
          <div className="text-sm text-muted-foreground mb-1">Overall SLA</div>
          <div className="text-2xl font-bold text-emerald-600">{complianceData.overall}%</div>
          <Progress value={complianceData.overall} className="mt-2 h-2" />
        </CardContent></Card>
        {(['critical', 'high', 'medium', 'low'] as const).map((p) => (
          <Card key={p}><CardContent className="p-4">
            <div className="text-sm text-muted-foreground mb-1 capitalize">{p}</div>
            <div className="text-2xl font-bold">{complianceData[p]}%</div>
            <Progress value={complianceData[p]} className="mt-2 h-2" />
          </CardContent></Card>
        ))}
      </div>

      {/* SLA Config Table */}
      <Card>
        <CardHeader><CardTitle className="text-base flex items-center gap-2"><Settings className="size-4" /> SLA Configuration</CardTitle></CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Priority</TableHead><TableHead>Response Time</TableHead><TableHead>Resolution Time</TableHead>
                <TableHead>Escalation After</TableHead><TableHead>Business Hours</TableHead><TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {configs.map((c) => (
                <TableRow key={c.id}>
                  <TableCell><Badge className={`capitalize ${c.priority === 'critical' ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300' : c.priority === 'high' ? 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300' : c.priority === 'medium' ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300' : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300'}`}>{c.priority}</Badge></TableCell>
                  <TableCell>
                    {editing === c.id ? <Input type="number" value={c.responseTime} onChange={(e) => updateConfig(c.id, 'responseTime', +e.target.value)} className="w-20" /> : fmt(c.responseTime)}
                  </TableCell>
                  <TableCell>
                    {editing === c.id ? <Input type="number" value={c.resolutionTime} onChange={(e) => updateConfig(c.id, 'resolutionTime', +e.target.value)} className="w-20" /> : fmt(c.resolutionTime)}
                  </TableCell>
                  <TableCell>
                    {editing === c.id ? <Input type="number" value={c.escalationAfter} onChange={(e) => updateConfig(c.id, 'escalationAfter', +e.target.value)} className="w-20" /> : fmt(c.escalationAfter)}
                  </TableCell>
                  <TableCell>
                    <Switch checked={c.businessHoursOnly} onCheckedChange={(v) => updateConfig(c.id, 'businessHoursOnly', v)} />
                  </TableCell>
                  <TableCell>
                    <Button size="sm" variant="outline" onClick={() => setEditing(editing === c.id ? null : c.id)}>
                      {editing === c.id ? 'Save' : 'Edit'}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

export default SLA;
