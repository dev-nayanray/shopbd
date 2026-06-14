'use client';

import { Shield, UserCheck, Eye, Download, Clock } from 'lucide-react';
import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { DSR_TYPE_COLORS, STATUS_COLORS } from './types';
import type { DataSubjectRequest, ConsentRecord, ProcessingActivity } from './types';

const DEMO_DSRS: DataSubjectRequest[] = [
  { id: 'DSR-001', type: 'access', requester: 'john.doe@email.com', status: 'pending', date: '2025-02-28', daysRemaining: 18 },
  { id: 'DSR-002', type: 'erasure', requester: 'jane.smith@email.com', status: 'in_progress', date: '2025-02-25', daysRemaining: 12 },
  { id: 'DSR-003', type: 'portability', requester: 'bob.w@email.com', status: 'completed', date: '2025-02-20', daysRemaining: 0 },
  { id: 'DSR-004', type: 'rectification', requester: 'alice.b@email.com', status: 'pending', date: '2025-03-01', daysRemaining: 28 },
];

const CONSENTS: ConsentRecord[] = [
  { id: 'c1', purpose: 'Marketing Emails', description: 'Send promotional content', consentRate: 72, totalRecords: 45231, lastUpdated: '2025-03-01', required: false },
  { id: 'c2', purpose: 'Analytics', description: 'Usage analytics tracking', consentRate: 89, totalRecords: 45231, lastUpdated: '2025-03-01', required: false },
  { id: 'c3', purpose: 'Essential', description: 'Core service functionality', consentRate: 100, totalRecords: 45231, lastUpdated: '2025-03-01', required: true },
];

const ACTIVITIES: ProcessingActivity[] = [
  { id: 'pa1', name: 'Order Processing', category: 'Core', legalBasis: 'Contract', dataTypes: ['Name', 'Address', 'Payment'], recipients: 'Payment Gateway', retention: '7 years' },
  { id: 'pa2', name: 'Email Marketing', category: 'Marketing', legalBasis: 'Consent', dataTypes: ['Email', 'Preferences'], recipients: 'Email Provider', retention: 'Until withdrawal' },
  { id: 'pa3', name: 'Analytics', category: 'Improvement', legalBasis: 'Legitimate Interest', dataTypes: ['Behavior', 'Device'], recipients: 'Analytics Provider', retention: '26 months' },
];

export function GDPR() {
  const [dsrs, setDsrs] = useState<DataSubjectRequest[]>(DEMO_DSRS);

  function processDSR(id: string) {
    setDsrs((prev) => prev.map((d) => d.id === id ? { ...d, status: 'in_progress' as const } : d));
  }

  return (
    <div className="space-y-4">
      {/* DPO & Score */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card><CardContent className="p-4">
          <div className="flex items-center gap-2 mb-2"><Shield className="size-4 text-emerald-600" /><span className="text-sm text-muted-foreground">GDPR Score</span></div>
          <div className="text-3xl font-bold text-emerald-600">87%</div>
          <Progress value={87} className="mt-2 h-2" />
        </CardContent></Card>
        <Card><CardContent className="p-4">
          <div className="text-sm text-muted-foreground mb-1">DPO</div>
          <div className="font-semibold">Sarah Legal</div>
          <div className="text-xs text-muted-foreground">dpo@shopbd.com</div>
        </CardContent></Card>
        <Card><CardContent className="p-4">
          <div className="text-sm text-muted-foreground mb-1">Breach Notifications (30d)</div>
          <div className="text-3xl font-bold text-emerald-600">0</div>
        </CardContent></Card>
      </div>

      {/* Data Subject Requests */}
      <Card>
        <CardHeader><CardTitle className="text-base flex items-center gap-2"><UserCheck className="size-4" />Data Subject Requests</CardTitle></CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow><TableHead>ID</TableHead><TableHead>Type</TableHead><TableHead>Requester</TableHead><TableHead>Status</TableHead><TableHead className="hidden md:table-cell">Days Left</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader>
            <TableBody>
              {dsrs.map((d) => (
                <TableRow key={d.id}>
                  <TableCell className="font-mono text-xs">{d.id}</TableCell>
                  <TableCell><Badge className={DSR_TYPE_COLORS[d.type]}>{d.type}</Badge></TableCell>
                  <TableCell className="text-sm">{d.requester}</TableCell>
                  <TableCell><Badge className={STATUS_COLORS[d.status]}>{d.status}</Badge></TableCell>
                  <TableCell className="hidden md:table-cell">{d.daysRemaining > 0 ? `${d.daysRemaining}d` : '—'}</TableCell>
                  <TableCell>{d.status === 'pending' && <Button size="sm" variant="outline" onClick={() => processDSR(d.id)}>Process</Button>}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Consent & Processing */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle className="text-base">Consent Management</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {CONSENTS.map((c) => (
              <div key={c.id} className="flex items-center justify-between">
                <div><div className="text-sm font-medium">{c.purpose} {c.required && <span className="text-xs text-muted-foreground">(required)</span>}</div><div className="text-xs text-muted-foreground">{c.description}</div></div>
                <div className="text-sm font-semibold">{c.consentRate}%</div>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base">Processing Activities</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {ACTIVITIES.map((a) => (
              <div key={a.id} className="border-l-2 border-emerald-500 pl-3">
                <div className="text-sm font-medium">{a.name}</div>
                <div className="text-xs text-muted-foreground">{a.legalBasis} · {a.retention}</div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default GDPR;
