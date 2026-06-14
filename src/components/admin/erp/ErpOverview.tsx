'use client';

import { Building2, Receipt, DollarSign, Clock } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatCurrency, JOURNAL_STATUS_COLORS, BILL_STATUS_COLORS } from './types';
import type { JournalEntry, VendorBill } from './types';

export function ErpOverview() {
  const [loading, setLoading] = useState(true);
  const [totalAssets, setTotalAssets] = useState(0);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [recentEntries, setRecentEntries] = useState<JournalEntry[]>([]);
  const [outstandingBills, setOutstandingBills] = useState<VendorBill[]>([]);

  useEffect(() => { fetchOverview(); }, []);

  async function fetchOverview() {
    setLoading(true);
    try {
      const [accountsRes, journalsRes, billsRes] = await Promise.allSettled([
        fetch('/api/erp/accounts'),
        fetch('/api/erp/journal-entries?limit=5'),
        fetch('/api/erp/vendor-bills?limit=5'),
      ]);

      if (accountsRes.status === 'fulfilled' && accountsRes.value.ok) {
        const json = await accountsRes.value.json();
        let assets = 0, rev = 0;
        (json.accounts || []).forEach((a: { type: string; balance: number }) => {
          if (a.type === 'asset') assets += a.balance;
          if (a.type === 'revenue') rev += a.balance;
        });
        setTotalAssets(assets);
        setTotalRevenue(rev);
      }

      if (journalsRes.status === 'fulfilled' && journalsRes.value.ok) {
        const json = await journalsRes.value.json();
        setRecentEntries(json.entries || json.data || []);
      }

      if (billsRes.status === 'fulfilled' && billsRes.value.ok) {
        const json = await billsRes.value.json();
        const bills = (json.bills || json.data || []) as VendorBill[];
        setOutstandingBills(bills.filter((b) => b.status !== 'paid' && b.status !== 'cancelled'));
      }
    } catch { console.error('Failed to fetch ERP overview'); }
    finally { setLoading(false); }
  }

  if (loading) return <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-32" />)}</div>;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Total Assets</CardTitle></CardHeader>
          <CardContent><div className="text-2xl font-bold text-emerald-600">{formatCurrency(totalAssets)}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Revenue</CardTitle></CardHeader>
          <CardContent><div className="text-2xl font-bold">{formatCurrency(totalRevenue)}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Outstanding Bills</CardTitle></CardHeader>
          <CardContent><div className="text-2xl font-bold">{outstandingBills.length}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Recent Entries</CardTitle></CardHeader>
          <CardContent><div className="text-2xl font-bold">{recentEntries.length}</div></CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Clock className="size-4" />Recent Journal Entries</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {recentEntries.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">No recent entries</p>
            ) : (
              recentEntries.slice(0, 5).map((e) => (
                <div key={e.id} className="flex items-center justify-between p-3 rounded-lg border">
                  <div className="flex items-center gap-3">
                    <div className="size-8 rounded bg-muted flex items-center justify-center"><Receipt className="size-4 text-muted-foreground" /></div>
                    <div>
                      <p className="text-sm font-medium">{e.description}</p>
                      <p className="text-xs text-muted-foreground">{e.entryNumber} · {new Date(e.date).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <Badge className={JOURNAL_STATUS_COLORS[e.status] || ''}>{e.status}</Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><DollarSign className="size-4" />Outstanding Bills</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {outstandingBills.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">No outstanding bills</p>
            ) : (
              outstandingBills.slice(0, 5).map((b) => (
                <div key={b.id} className="flex items-center justify-between p-3 rounded-lg border">
                  <div className="flex items-center gap-3">
                    <div className="size-8 rounded bg-muted flex items-center justify-center"><Building2 className="size-4 text-muted-foreground" /></div>
                    <div>
                      <p className="text-sm font-medium">{b.billNumber}</p>
                      <p className="text-xs text-muted-foreground">Due: {new Date(b.dueDate).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold">{formatCurrency(b.totalAmount - b.paidAmount)}</p>
                    <Badge className={BILL_STATUS_COLORS[b.status] || ''}>{b.status}</Badge>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
