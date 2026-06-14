'use client';

import { FileSignature, Calendar, AlertTriangle } from 'lucide-react';
import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { CONTRACT_STATUS_COLORS } from './types';
import type { Contract } from './types';

const DEMO_CONTRACTS: Contract[] = [
  { id: 'CT-001', company: 'Acme Corp', value: '$120,000/yr', terms: 'Annual', startDate: '2024-06-01', renewalDate: '2025-06-01', status: 'active' },
  { id: 'CT-002', company: 'TechStart Inc', value: '$48,000/yr', terms: 'Annual', startDate: '2024-09-15', renewalDate: '2025-03-15', status: 'expiring' },
  { id: 'CT-003', company: 'GlobalTrade', value: '$250,000/yr', terms: 'Multi-year', startDate: '2023-01-01', renewalDate: '2026-01-01', status: 'active' },
  { id: 'CT-004', company: 'ShopEasy', value: '$15,000/yr', terms: 'Monthly', startDate: '2024-03-01', renewalDate: '2025-02-28', status: 'expired' },
  { id: 'CT-005', company: 'RetailPro', value: '$85,000/yr', terms: 'Annual', startDate: '2025-04-01', renewalDate: '2026-04-01', status: 'draft' },
];

export function Contracts() {
  const [contracts, setContracts] = useState<Contract[]>(DEMO_CONTRACTS);
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const filtered = filterStatus === 'all' ? contracts : contracts.filter((c) => c.status === filterStatus);

  const statusCounts = {
    active: contracts.filter((c) => c.status === 'active').length,
    expiring: contracts.filter((c) => c.status === 'expiring').length,
    expired: contracts.filter((c) => c.status === 'expired').length,
    draft: contracts.filter((c) => c.status === 'draft').length,
  };

  function renewContract(id: string) {
    setContracts((prev) => prev.map((c) => c.id === id ? { ...c, status: 'active' as const, renewalDate: '2026-03-15' } : c));
  }

  return (
    <div className="space-y-4">
      {/* Status Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {(['active', 'expiring', 'expired', 'draft'] as const).map((s) => (
          <Card key={s} className="cursor-pointer" onClick={() => setFilterStatus(filterStatus === s ? 'all' : s)}>
            <CardContent className="p-3 flex items-center justify-between">
              <div>
                <div className="text-xs text-muted-foreground capitalize">{s}</div>
                <div className="text-xl font-bold">{statusCounts[s]}</div>
              </div>
              {s === 'expiring' && statusCounts[s] > 0 && <AlertTriangle className="size-5 text-amber-500" />}
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base flex items-center gap-2"><FileSignature className="size-4" />Enterprise Contracts</CardTitle></CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow><TableHead>Company</TableHead><TableHead>Value</TableHead><TableHead className="hidden md:table-cell">Terms</TableHead>
                <TableHead className="hidden lg:table-cell">Start</TableHead><TableHead>Renewal</TableHead><TableHead>Status</TableHead><TableHead>Actions</TableHead></TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-medium">{c.company}</TableCell>
                  <TableCell>{c.value}</TableCell>
                  <TableCell className="hidden md:table-cell">{c.terms}</TableCell>
                  <TableCell className="hidden lg:table-cell">{c.startDate}</TableCell>
                  <TableCell className="flex items-center gap-1"><Calendar className="size-3" />{c.renewalDate}</TableCell>
                  <TableCell><Badge className={CONTRACT_STATUS_COLORS[c.status]}>{c.status}</Badge></TableCell>
                  <TableCell>
                    {(c.status === 'expiring' || c.status === 'expired') && (
                      <Button size="sm" variant="outline" onClick={() => renewContract(c.id)}>Renew</Button>
                    )}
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

export default Contracts;
