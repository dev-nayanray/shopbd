'use client';

import { Package, RefreshCw, Search, CheckCircle2, Clock, AlertTriangle, ArrowRightLeft } from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatDateTime } from '@/lib/utils-ecommerce';
import { PLATFORM_CONFIG } from './types';

interface ProductSyncItem {
  id: string;
  productName: string;
  sku: string;
  channels: { platform: string; status: string; price: number }[];
  lastSync: string | null;
}

const syncColors: Record<string, string> = {
  synced: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300',
  pending: 'bg-amber-100 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300',
  error: 'bg-red-100 text-red-700 dark:bg-red-950/30 dark:text-red-300',
};
const syncIcons: Record<string, React.ElementType> = { synced: CheckCircle2, pending: Clock, error: AlertTriangle };

const demoProducts: ProductSyncItem[] = [
  { id: '1', productName: 'Wireless Headphones Pro', sku: 'WHP-001', channels: [{ platform: 'amazon', status: 'synced', price: 4500 }, { platform: 'facebook', status: 'synced', price: 4500 }, { platform: 'instagram', status: 'pending', price: 0 }], lastSync: '2026-06-13T10:00:00Z' },
  { id: '2', productName: 'Smart Watch Ultra', sku: 'SWU-002', channels: [{ platform: 'amazon', status: 'synced', price: 8900 }, { platform: 'ebay', status: 'error', price: 0 }], lastSync: '2026-06-13T08:00:00Z' },
  { id: '3', productName: 'USB-C Hub 7-in-1', sku: 'UCH-003', channels: [{ platform: 'amazon', status: 'synced', price: 2200 }, { platform: 'facebook', status: 'synced', price: 2200 }, { platform: 'tiktok', status: 'synced', price: 2200 }], lastSync: '2026-06-13T12:00:00Z' },
  { id: '4', productName: 'Laptop Stand Adjustable', sku: 'LSA-004', channels: [{ platform: 'amazon', status: 'pending', price: 0 }, { platform: 'instagram', status: 'pending', price: 0 }], lastSync: '2026-06-12T20:00:00Z' },
  { id: '5', productName: 'Mechanical Keyboard RGB', sku: 'MKR-005', channels: [{ platform: 'facebook', status: 'synced', price: 5600 }, { platform: 'ebay', status: 'error', price: 0 }], lastSync: '2026-06-13T06:00:00Z' },
  { id: '6', productName: 'Bluetooth Speaker Mini', sku: 'BSM-006', channels: [{ platform: 'amazon', status: 'synced', price: 1800 }, { platform: 'tiktok', status: 'synced', price: 1800 }], lastSync: '2026-06-13T11:00:00Z' },
];

export function ProductSyncTab() {
  const [products] = useState<ProductSyncItem[]>(demoProducts);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  const handlePushProduct = (product: ProductSyncItem) => {
    toast.success(`Pushing "${product.productName}" to all channels...`);
  };

  const handleBulkSync = () => {
    toast.success('Bulk sync initiated for all products');
  };

  const filtered = products.filter(p => {
    const matchesSearch = p.productName.toLowerCase().includes(search.toLowerCase()) || p.sku.toLowerCase().includes(search.toLowerCase());
    const overallStatus = p.channels.some(c => c.status === 'error') ? 'error' : p.channels.some(c => c.status === 'pending') ? 'pending' : 'synced';
    const matchesStatus = filterStatus === 'all' || overallStatus === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const fullySynced = products.filter(p => p.channels.every(c => c.status === 'synced')).length;
  const hasPending = products.filter(p => p.channels.some(c => c.status === 'pending')).length;
  const hasErrors = products.filter(p => p.channels.some(c => c.status === 'error')).length;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-4">
        <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">Total Products</div><div className="text-2xl font-bold">{products.length}</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">Fully Synced</div><div className="text-2xl font-bold text-emerald-600">{fullySynced}</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">Pending</div><div className="text-2xl font-bold text-amber-600">{hasPending}</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">Errors</div><div className="text-2xl font-bold text-red-600">{hasErrors}</div></CardContent></Card>
      </div>

      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products..." className="pl-9" />
          </div>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-36"><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent><SelectItem value="all">All Status</SelectItem><SelectItem value="synced">Synced</SelectItem><SelectItem value="pending">Pending</SelectItem><SelectItem value="error">Error</SelectItem></SelectContent>
          </Select>
        </div>
        <Button onClick={handleBulkSync}><ArrowRightLeft className="size-4 mr-1" /> Bulk Sync All</Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead><TableHead className="hidden sm:table-cell">SKU</TableHead><TableHead>Channels</TableHead>
                <TableHead>Sync Status</TableHead><TableHead className="hidden md:table-cell">Last Sync</TableHead><TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No products found</TableCell></TableRow>
              ) : filtered.map(product => {
                const overallStatus = product.channels.some(c => c.status === 'error') ? 'error' : product.channels.some(c => c.status === 'pending') ? 'pending' : 'synced';
                const OverallIcon = syncIcons[overallStatus];
                return (
                  <TableRow key={product.id}>
                    <TableCell><div className="flex items-center gap-2"><Package className="size-4 text-emerald-600 shrink-0" /><span className="font-medium">{product.productName}</span></div></TableCell>
                    <TableCell className="hidden sm:table-cell font-mono text-xs">{product.sku}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 flex-wrap">
                        {product.channels.map((ch, i) => {
                          const Icon = syncIcons[ch.status];
                          const config = PLATFORM_CONFIG.find(p => p.value === ch.platform);
                          return <Badge key={i} variant="outline" className="text-[10px] flex items-center gap-1">{config?.icon} {ch.platform} <Icon className="size-2.5" /></Badge>;
                        })}
                      </div>
                    </TableCell>
                    <TableCell><Badge className={`text-[10px] ${syncColors[overallStatus]}`}><OverallIcon className="size-3 mr-1" />{overallStatus}</Badge></TableCell>
                    <TableCell className="hidden md:table-cell text-sm text-muted-foreground">{product.lastSync ? formatDateTime(product.lastSync) : '—'}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" onClick={() => handlePushProduct(product)}><RefreshCw className="size-4" /></Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
