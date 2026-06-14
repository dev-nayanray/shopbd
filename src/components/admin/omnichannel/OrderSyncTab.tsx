'use client';

import { Search, Download, CheckCircle2, Clock } from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatPrice } from '@/lib/utils-ecommerce';
import { PLATFORM_CONFIG } from './types';

interface ChannelOrder {
  id: string;
  orderNumber: string;
  channel: string;
  customer: string;
  total: number;
  status: string;
  imported: boolean;
  importedAt: string | null;
  createdAt: string;
}

const channelColors: Record<string, string> = {
  amazon: 'bg-amber-100 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300',
  ebay: 'bg-blue-100 text-blue-700 dark:bg-blue-950/30 dark:text-blue-300',
  facebook: 'bg-sky-100 text-sky-700 dark:bg-sky-950/30 dark:text-sky-300',
  instagram: 'bg-pink-100 text-pink-700 dark:bg-pink-950/30 dark:text-pink-300',
  tiktok: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
};
const statusColors: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300',
  processing: 'bg-blue-100 text-blue-700 dark:bg-blue-950/30 dark:text-blue-300',
  shipped: 'bg-purple-100 text-purple-700 dark:bg-purple-950/30 dark:text-purple-300',
  delivered: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300',
  cancelled: 'bg-red-100 text-red-700 dark:bg-red-950/30 dark:text-red-300',
};

const demoOrders: ChannelOrder[] = [
  { id: '1', orderNumber: 'AMZ-2026-4891', channel: 'amazon', customer: 'Rahim Ahmed', total: 4500, status: 'pending', imported: true, importedAt: '2026-06-13T08:00:00Z', createdAt: '2026-06-13T07:30:00Z' },
  { id: '2', orderNumber: 'FB-2026-2234', channel: 'facebook', customer: 'Fatima Khan', total: 2800, status: 'processing', imported: true, importedAt: '2026-06-13T06:00:00Z', createdAt: '2026-06-12T22:00:00Z' },
  { id: '3', orderNumber: 'IG-2026-1105', channel: 'instagram', customer: 'Karim Hassan', total: 6200, status: 'shipped', imported: false, importedAt: null, createdAt: '2026-06-13T04:00:00Z' },
  { id: '4', orderNumber: 'EB-2026-3378', channel: 'ebay', customer: 'Nusrat Jahan', total: 1850, status: 'pending', imported: false, importedAt: null, createdAt: '2026-06-13T02:00:00Z' },
  { id: '5', orderNumber: 'TT-2026-0892', channel: 'tiktok', customer: 'Imran Ali', total: 3200, status: 'delivered', imported: true, importedAt: '2026-06-12T18:00:00Z', createdAt: '2026-06-10T10:00:00Z' },
  { id: '6', orderNumber: 'AMZ-2026-4892', channel: 'amazon', customer: 'Sadia Rahman', total: 8900, status: 'cancelled', imported: true, importedAt: '2026-06-12T14:00:00Z', createdAt: '2026-06-11T08:00:00Z' },
];

export function OrderSyncTab() {
  const [orders, setOrders] = useState<ChannelOrder[]>(demoOrders);
  const [search, setSearch] = useState('');
  const [filterChannel, setFilterChannel] = useState('all');

  const handleImport = (order: ChannelOrder) => {
    setOrders(prev => prev.map(o => o.id === order.id ? { ...o, imported: true, importedAt: new Date().toISOString() } : o));
    toast.success(`Order ${order.orderNumber} imported`);
  };

  const handleImportAll = () => {
    const unimported = orders.filter(o => !o.imported);
    if (unimported.length === 0) { toast.info('All orders already imported'); return; }
    setOrders(prev => prev.map(o => ({ ...o, imported: true, importedAt: o.importedAt || new Date().toISOString() })));
    toast.success(`${unimported.length} orders imported`);
  };

  const filtered = orders.filter(o => {
    const matchesSearch = o.orderNumber.toLowerCase().includes(search.toLowerCase()) || o.customer.toLowerCase().includes(search.toLowerCase());
    const matchesChannel = filterChannel === 'all' || o.channel === filterChannel;
    return matchesSearch && matchesChannel;
  });

  const totalRevenue = orders.reduce((a, o) => a + o.total, 0);
  const importedCount = orders.filter(o => o.imported).length;
  const pendingCount = orders.filter(o => !o.imported).length;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-4">
        <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">Channel Orders</div><div className="text-2xl font-bold">{orders.length}</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">Total Revenue</div><div className="text-2xl font-bold">{formatPrice(totalRevenue)}</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">Imported</div><div className="text-2xl font-bold text-emerald-600">{importedCount}</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">Pending Import</div><div className="text-2xl font-bold text-amber-600">{pendingCount}</div></CardContent></Card>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search orders..." className="pl-9" />
        </div>
        <Select value={filterChannel} onValueChange={setFilterChannel}>
          <SelectTrigger className="w-40"><SelectValue placeholder="All Channels" /></SelectTrigger>
          <SelectContent><SelectItem value="all">All Channels</SelectItem>{PLATFORM_CONFIG.map(p => <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>)}</SelectContent>
        </Select>
        <Button onClick={handleImportAll}><Download className="size-4 mr-1" /> Import All</Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order #</TableHead><TableHead>Channel</TableHead><TableHead className="hidden sm:table-cell">Customer</TableHead>
                <TableHead>Total</TableHead><TableHead>Status</TableHead><TableHead className="hidden md:table-cell">Imported</TableHead><TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No orders found</TableCell></TableRow>
              ) : filtered.map(order => (
                <TableRow key={order.id}>
                  <TableCell className="font-mono text-xs">{order.orderNumber}</TableCell>
                  <TableCell><Badge className={`text-[10px] ${channelColors[order.channel] || 'bg-gray-100 text-gray-700'}`}>{order.channel}</Badge></TableCell>
                  <TableCell className="hidden sm:table-cell">{order.customer}</TableCell>
                  <TableCell className="font-medium">{formatPrice(order.total)}</TableCell>
                  <TableCell><Badge className={`text-[10px] ${statusColors[order.status] || ''}`}>{order.status}</Badge></TableCell>
                  <TableCell className="hidden md:table-cell">
                    {order.imported ? <div className="flex items-center gap-1 text-emerald-600"><CheckCircle2 className="size-3.5" /><span className="text-xs">Yes</span></div>
                      : <div className="flex items-center gap-1 text-amber-600"><Clock className="size-3.5" /><span className="text-xs">Pending</span></div>}
                  </TableCell>
                  <TableCell className="text-right">{!order.imported && <Button variant="ghost" size="sm" onClick={() => handleImport(order)}><Download className="size-4" /></Button>}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
