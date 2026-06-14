'use client';

import {
  FileText,
  Search,
  ArrowUpCircle,
  ArrowDownCircle,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Download,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatDateTime } from '@/lib/utils-ecommerce';
import type { InventoryLog, Warehouse } from '@/types';

export function StockLogsTab() {
  const [logs, setLogs] = useState<InventoryLog[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [typeFilter, setTypeFilter] = useState('all');
  const [warehouseFilter, setWarehouseFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const limit = 15;

  useEffect(() => {
    fetchLogs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, typeFilter, warehouseFilter]);

  useEffect(() => {
    fetchWarehouses();
  }, []);

  async function fetchLogs() {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        ...(typeFilter !== 'all' && { type: typeFilter }),
        ...(warehouseFilter !== 'all' && { warehouseId: warehouseFilter }),
        ...(search && { search }),
        ...(startDate && { startDate }),
        ...(endDate && { endDate }),
      });
      const res = await fetch(`/api/inventory/logs?${params}`);
      if (res.ok) {
        const json = await res.json();
        setLogs(json.data || []);
        setTotal(json.pagination?.total || 0);
      }
    } catch (error) {
      console.error('Failed to fetch inventory logs:', error);
    } finally {
      setLoading(false);
    }
  }

  async function fetchWarehouses() {
    try {
      const res = await fetch('/api/inventory/warehouses?limit=100');
      if (res.ok) {
        const json = await res.json();
        setWarehouses(json.data || []);
      }
    } catch (error) {
      console.error('Failed to fetch warehouses:', error);
    }
  }

  function getTypeIcon(type: string) {
    switch (type) {
      case 'in':
      case 'restock':
      case 'purchase_order':
        return <ArrowUpCircle className="size-4 text-emerald-500" />;
      case 'out':
      case 'sale':
        return <ArrowDownCircle className="size-4 text-red-500" />;
      default:
        return <RefreshCw className="size-4 text-amber-500" />;
    }
  }

  function getTypeBadge(type: string) {
    const colors: Record<string, string> = {
      in: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400',
      out: 'bg-red-100 text-red-800 dark:bg-red-950/30 dark:text-red-400',
      adjustment: 'bg-amber-100 text-amber-800 dark:bg-amber-950/30 dark:text-amber-400',
      sale: 'bg-teal-100 text-teal-800 dark:bg-teal-950/30 dark:text-teal-400',
      restock: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400',
      purchase_order: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-950/30 dark:text-cyan-400',
      return: 'bg-purple-100 text-purple-800 dark:bg-purple-950/30 dark:text-purple-400',
      transfer: 'bg-orange-100 text-orange-800 dark:bg-orange-950/30 dark:text-orange-400',
    };
    return colors[type] || 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
  }

  function exportLogs() {
    const headers = ['Date', 'Product', 'SKU', 'Warehouse', 'Type', 'Quantity', 'Previous Stock', 'New Stock', 'Reason'];
    const rows = logs.map((log) => [
      formatDateTime(log.createdAt),
      log.product?.name || '',
      log.product?.sku || '',
      log.warehouse?.name || '',
      log.type,
      String(log.quantity),
      String(log.previousStock),
      String(log.newStock),
      log.reason || '',
    ]);
    const csv = [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `inventory-logs-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Stock Logs</h2>
          <p className="text-sm text-muted-foreground">Track all stock movements and changes</p>
        </div>
        <Button variant="outline" size="sm" onClick={exportLogs} disabled={logs.length === 0}>
          <Download className="mr-2 size-4" />
          Export CSV
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
              <Input
                placeholder="Search by reason or reference..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
                onKeyDown={(e) => e.key === 'Enter' && fetchLogs()}
              />
            </div>
            <Select value={typeFilter} onValueChange={(v) => { setTypeFilter(v); setPage(1); }}>
              <SelectTrigger className="w-full sm:w-[160px]">
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="in">Stock In</SelectItem>
                <SelectItem value="out">Stock Out</SelectItem>
                <SelectItem value="adjustment">Adjustment</SelectItem>
                <SelectItem value="sale">Sale</SelectItem>
                <SelectItem value="restock">Restock</SelectItem>
                <SelectItem value="purchase_order">Purchase</SelectItem>
                <SelectItem value="return">Return</SelectItem>
                <SelectItem value="transfer">Transfer</SelectItem>
              </SelectContent>
            </Select>
            <Select value={warehouseFilter} onValueChange={(v) => { setWarehouseFilter(v); setPage(1); }}>
              <SelectTrigger className="w-full sm:w-[160px]">
                <SelectValue placeholder="Warehouse" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Warehouses</SelectItem>
                {warehouses.map((wh) => (
                  <SelectItem key={wh.id} value={wh.id}>{wh.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="flex gap-2">
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full sm:w-[140px]"
                placeholder="From"
              />
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full sm:w-[140px]"
                placeholder="To"
              />
            </div>
            <Button variant="outline" onClick={fetchLogs}>
              <RefreshCw className="mr-2 size-4" />
              Apply
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Logs Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Type</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Warehouse</TableHead>
                <TableHead>Quantity</TableHead>
                <TableHead>Previous</TableHead>
                <TableHead>New</TableHead>
                <TableHead>Reason / Ref</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <TableRow key={i}>
                    {Array.from({ length: 8 }).map((_, j) => (
                      <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>
                    ))}
                  </TableRow>
                ))
              ) : logs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                    <FileText className="mx-auto mb-2 size-8 text-muted-foreground/50" />
                    No inventory logs found
                  </TableCell>
                </TableRow>
              ) : (
                logs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {getTypeIcon(log.type)}
                        <Badge variant="secondary" className={`text-xs capitalize ${getTypeBadge(log.type)}`}>
                          {log.type.replace('_', ' ')}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell className="font-medium text-sm">
                      {log.product?.name || `Product #${log.productId.slice(0, 8)}`}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {log.warehouse?.name || '—'}
                    </TableCell>
                    <TableCell className="text-sm font-medium">
                      <span className={log.quantity >= 0 ? 'text-emerald-600' : 'text-red-600'}>
                        {log.quantity >= 0 ? '+' : ''}{log.quantity}
                      </span>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{log.previousStock}</TableCell>
                    <TableCell className="text-sm font-medium">{log.newStock}</TableCell>
                    <TableCell className="text-sm text-muted-foreground max-w-[150px] truncate">
                      {log.reason || log.referenceId || '—'}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                      {formatDateTime(log.createdAt)}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>

        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t">
            <p className="text-sm text-muted-foreground">
              Showing {(page - 1) * limit + 1} to {Math.min(page * limit, total)} of {total}
            </p>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" className="size-8" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                <ChevronLeft className="size-4" />
              </Button>
              <span className="text-sm font-medium">{page} / {totalPages}</span>
              <Button variant="outline" size="icon" className="size-8" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
                <ChevronRight className="size-4" />
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}

export default StockLogsTab;
