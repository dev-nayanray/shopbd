'use client';

import { ArrowRightLeft, Plus, RefreshCw } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { TRANSFER_STATUS_COLORS } from './types';
import type { StockTransfer } from './types';

export function Transfers() {
  const [transfers, setTransfers] = useState<StockTransfer[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [showDialog, setShowDialog] = useState(false);

  const fetchTransfers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.set('status', statusFilter);
      params.set('limit', '100');
      const res = await fetch(`/api/wms/stock-transfers?${params}`);
      const data = await res.json();
      setTransfers(data.transfers || data.data || []);
    } catch { toast.error('Failed to fetch transfers'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchTransfers(); }, []);

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    try {
      const res = await fetch('/api/wms/stock-transfers', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fromWarehouseId: form.get('fromWarehouseId'),
          toWarehouseId: form.get('toWarehouseId'),
          notes: form.get('notes') || undefined,
        }),
      });
      if (res.ok) { toast.success('Transfer created'); setShowDialog(false); fetchTransfers(); }
      else toast.error('Failed to create transfer');
    } catch { toast.error('Failed to create transfer'); }
  };

  const handleStatusUpdate = async (id: string, status: string) => {
    try {
      const res = await fetch(`/api/wms/stock-transfers?id=${id}`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (res.ok) { toast.success(`Transfer ${status}`); fetchTransfers(); }
      else toast.error('Failed to update transfer');
    } catch { toast.error('Failed to update transfer'); }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex gap-2 flex-wrap">
          <select className="text-sm border rounded px-2 py-1 bg-background" value={statusFilter} onChange={e => { setStatusFilter(e.target.value); fetchTransfers(); }}>
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="in_transit">In Transit</option>
            <option value="received">Received</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <Button variant="outline" size="sm" onClick={fetchTransfers}><RefreshCw className="mr-1 size-3.5" />Refresh</Button>
        </div>
        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogTrigger asChild><Button size="sm"><Plus className="mr-1 size-3.5" />New Transfer</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Create Stock Transfer</DialogTitle></DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div><Label>From Warehouse ID *</Label><Input name="fromWarehouseId" required /></div>
              <div><Label>To Warehouse ID *</Label><Input name="toWarehouseId" required /></div>
              <div><Label>Notes</Label><Textarea name="notes" placeholder="Transfer notes..." rows={3} /></div>
              <Button type="submit" className="w-full"><ArrowRightLeft className="mr-1 size-4" />Create Transfer</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total', value: transfers.length, color: 'text-emerald-600' },
          { label: 'Pending', value: transfers.filter(t => t.status === 'pending').length, color: 'text-amber-600' },
          { label: 'In Transit', value: transfers.filter(t => t.status === 'in_transit').length, color: 'text-blue-600' },
          { label: 'Received', value: transfers.filter(t => t.status === 'received').length, color: 'text-teal-600' },
        ].map(s => <Card key={s.label}><CardContent className="p-4"><p className={`text-2xl font-bold ${s.color}`}>{s.value}</p><p className="text-xs text-muted-foreground">{s.label}</p></CardContent></Card>)}
      </div>

      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-base">Stock Transfers</CardTitle></CardHeader>
        <CardContent className="p-0">
          <ScrollArea className="max-h-96">
            {loading ? <div className="p-4 space-y-2">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
            : transfers.length === 0 ? <div className="p-8 text-center text-muted-foreground"><ArrowRightLeft className="mx-auto mb-2 size-8 opacity-50" /><p>No transfers found</p></div>
            : (
              <Table>
                <TableHeader><TableRow><TableHead>Transfer #</TableHead><TableHead>From → To</TableHead><TableHead>Items</TableHead><TableHead>Status</TableHead><TableHead>Date</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader>
                <TableBody>
                  {transfers.map(t => (
                    <TableRow key={t.id}>
                      <TableCell className="font-mono text-sm font-medium">{t.transferNumber}</TableCell>
                      <TableCell className="text-sm">{t.fromWarehouseId.substring(0, 8)} → {t.toWarehouseId.substring(0, 8)}</TableCell>
                      <TableCell><Badge variant="secondary">{t.items?.length || 0}</Badge></TableCell>
                      <TableCell><Badge className={TRANSFER_STATUS_COLORS[t.status] || ''}>{t.status.replace('_', ' ')}</Badge></TableCell>
                      <TableCell className="text-sm text-muted-foreground">{new Date(t.createdAt).toLocaleDateString()}</TableCell>
                      <TableCell>
                        {t.status === 'pending' && <Button variant="outline" size="sm" onClick={() => handleStatusUpdate(t.id, 'in_transit')}>Ship</Button>}
                        {t.status === 'in_transit' && <Button variant="outline" size="sm" onClick={() => handleStatusUpdate(t.id, 'received')}>Receive</Button>}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}
