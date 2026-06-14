'use client';

import { DollarSign, CheckCircle, Clock, CreditCard } from 'lucide-react';
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import type { Commission } from './types';

const DEMO_COMMISSIONS: Commission[] = [
  { id: 'C-001', repName: 'Mike R.', earned: 12400, pending: 3200, paidOut: 9200, deals: 8, payoutDate: '2025-03-15' },
  { id: 'C-002', repName: 'Sarah K.', earned: 8900, pending: 4100, paidOut: 4800, deals: 6, payoutDate: '2025-03-15' },
  { id: 'C-003', repName: 'Tom B.', earned: 5600, pending: 1800, paidOut: 3800, deals: 4, payoutDate: '2025-03-15' },
  { id: 'C-004', repName: 'Lisa M.', earned: 15800, pending: 6200, paidOut: 9600, deals: 12, payoutDate: '2025-03-15' },
];

const PAYOUT_HISTORY = [
  { date: '2025-02-15', amount: 18400, reps: 4 },
  { date: '2025-01-15', amount: 15200, reps: 4 },
  { date: '2024-12-15', amount: 22100, reps: 5 },
];

export function Commissions() {
  const [commissions] = useState<Commission[]>(DEMO_COMMISSIONS);
  const [showHistory, setShowHistory] = useState(false);

  const totals = {
    earned: commissions.reduce((s, c) => s + c.earned, 0),
    pending: commissions.reduce((s, c) => s + c.pending, 0),
    paidOut: commissions.reduce((s, c) => s + c.paidOut, 0),
  };

  return (
    <div className="space-y-4">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card><CardContent className="p-4">
          <div className="flex items-center justify-between mb-1"><span className="text-sm text-muted-foreground">Total Earned</span><DollarSign className="size-4 text-emerald-600" /></div>
          <div className="text-2xl font-bold text-emerald-600">${totals.earned.toLocaleString()}</div>
        </CardContent></Card>
        <Card><CardContent className="p-4">
          <div className="flex items-center justify-between mb-1"><span className="text-sm text-muted-foreground">Pending</span><Clock className="size-4 text-amber-600" /></div>
          <div className="text-2xl font-bold text-amber-600">${totals.pending.toLocaleString()}</div>
        </CardContent></Card>
        <Card><CardContent className="p-4">
          <div className="flex items-center justify-between mb-1"><span className="text-sm text-muted-foreground">Paid Out</span><CheckCircle className="size-4 text-blue-600" /></div>
          <div className="text-2xl font-bold text-blue-600">${totals.paidOut.toLocaleString()}</div>
        </CardContent></Card>
      </div>

      {/* Rep Table */}
      <Card>
        <CardHeader><CardTitle className="text-base">Commission by Sales Rep</CardTitle></CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow><TableHead>Rep</TableHead><TableHead>Earned</TableHead><TableHead>Pending</TableHead><TableHead>Paid Out</TableHead><TableHead className="hidden md:table-cell">Deals</TableHead><TableHead>Payout Date</TableHead></TableRow>
            </TableHeader>
            <TableBody>
              {commissions.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-medium">{c.repName}</TableCell>
                  <TableCell className="text-emerald-600 font-semibold">${c.earned.toLocaleString()}</TableCell>
                  <TableCell className="text-amber-600">${c.pending.toLocaleString()}</TableCell>
                  <TableCell>${c.paidOut.toLocaleString()}</TableCell>
                  <TableCell className="hidden md:table-cell">{c.deals}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{c.payoutDate}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Payout History */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold flex items-center gap-2"><CreditCard className="size-4" />Payout History</h3>
        <Button size="sm" variant="outline" onClick={() => setShowHistory(!showHistory)}>{showHistory ? 'Hide' : 'Show'}</Button>
      </div>
      {showHistory && (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader><TableRow><TableHead>Date</TableHead><TableHead>Amount</TableHead><TableHead>Reps</TableHead></TableRow></TableHeader>
              <TableBody>
                {PAYOUT_HISTORY.map((p) => (
                  <TableRow key={p.date}>
                    <TableCell>{p.date}</TableCell>
                    <TableCell className="font-semibold">${p.amount.toLocaleString()}</TableCell>
                    <TableCell>{p.reps}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default Commissions;
