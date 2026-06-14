'use client';

import { PackageCheck, RefreshCw, ScanLine } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PACK_STATUS_COLORS } from './types';
import type { PackOrder } from './types';

export function PackOrders() {
  const [orders, setOrders] = useState<PackOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [scanCode, setScanCode] = useState('');

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/wms/pack-orders?limit=100');
      const data = await res.json();
      setOrders(data.packOrders || data.data || []);
    } catch { toast.error('Failed to fetch pack orders'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchOrders(); }, []);

  const handleStatusUpdate = async (id: string, status: string, extra?: Record<string, string>) => {
    try {
      const res = await fetch(`/api/wms/pack-orders?id=${id}`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, ...extra }),
      });
      if (res.ok) { toast.success(`Order ${status}`); fetchOrders(); }
      else toast.error('Failed to update order');
    } catch { toast.error('Failed to update order'); }
  };

  const handleScan = () => {
    if (!scanCode.trim()) return;
    const found = orders.find(o => o.trackingNumber === scanCode || o.orderId === scanCode || o.id === scanCode);
    if (found) toast.success(`Found: ${found.id.substring(0, 8)}`);
    else toast.error('Order not found');
    setScanCode('');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex gap-2 items-center">
          <div className="relative">
            <ScanLine className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
            <Input placeholder="Scan code / order ID..." value={scanCode} onChange={e => setScanCode(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleScan()} className="pl-9 w-[220px]" />
          </div>
          <Button variant="outline" size="sm" onClick={handleScan}>Scan</Button>
        </div>
        <Button variant="outline" size="sm" onClick={fetchOrders}><RefreshCw className="mr-1 size-3.5" />Refresh</Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total', value: orders.length, color: 'text-emerald-600' },
          { label: 'Pending', value: orders.filter(o => o.status === 'pending').length, color: 'text-amber-600' },
          { label: 'Packing', value: orders.filter(o => o.status === 'packing').length, color: 'text-blue-600' },
          { label: 'Shipped', value: orders.filter(o => o.status === 'shipped').length, color: 'text-teal-600' },
        ].map(s => <Card key={s.label}><CardContent className="p-4"><p className={`text-2xl font-bold ${s.color}`}>{s.value}</p><p className="text-xs text-muted-foreground">{s.label}</p></CardContent></Card>)}
      </div>

      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-base">Pack Order Queue</CardTitle></CardHeader>
        <CardContent className="p-0">
          <ScrollArea className="max-h-96">
            {loading ? <div className="p-4 space-y-2">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
            : orders.length === 0 ? <div className="p-8 text-center text-muted-foreground"><PackageCheck className="mx-auto mb-2 size-8 opacity-50" /><p>No pack orders found</p></div>
            : (
              <Table>
                <TableHeader><TableRow><TableHead>ID</TableHead><TableHead>Order</TableHead><TableHead>Weight</TableHead><TableHead>Tracking</TableHead><TableHead>Status</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader>
                <TableBody>
                  {orders.map(o => (
                    <TableRow key={o.id}>
                      <TableCell className="font-mono text-xs">{o.id.substring(0, 8)}</TableCell>
                      <TableCell className="text-sm">{o.orderId ? o.orderId.substring(0, 8) : '-'}</TableCell>
                      <TableCell className="text-sm">{o.weight ? `${o.weight}kg` : '-'}</TableCell>
                      <TableCell className="text-sm font-mono">{o.trackingNumber || '-'}</TableCell>
                      <TableCell><Badge className={PACK_STATUS_COLORS[o.status] || ''}>{o.status}</Badge></TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {o.status === 'pending' && <Button variant="outline" size="sm" onClick={() => handleStatusUpdate(o.id, 'packing')}>Pack</Button>}
                          {o.status === 'packing' && <Button variant="outline" size="sm" onClick={() => handleStatusUpdate(o.id, 'packed')}>Verify</Button>}
                          {o.status === 'packed' && <Button variant="outline" size="sm" className="text-emerald-600" onClick={() => handleStatusUpdate(o.id, 'shipped')}>Ship</Button>}
                        </div>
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
