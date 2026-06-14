'use client';

import {
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Eye,
  Download,
  Filter,
  X,
} from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatPriceShort, formatDateTime, getStatusColor } from '@/lib/utils-ecommerce';
import { getMethodBadge, type PaymentTransaction } from './types';

export function TransactionsTab() {
  const [transactions, setTransactions] = useState<PaymentTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [gatewayFilter, setGatewayFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [selectedTx, setSelectedTx] = useState<PaymentTransaction | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const limit = 15;

  useEffect(() => {
    fetchTransactions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, gatewayFilter, statusFilter, startDate, endDate]);

  async function fetchTransactions() {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        ...(gatewayFilter !== 'all' && { method: gatewayFilter }),
        ...(statusFilter !== 'all' && { status: statusFilter }),
        ...(search && { search }),
        ...(startDate && { startDate }),
        ...(endDate && { endDate }),
      });
      const res = await fetch(`/api/payments/transactions?${params}`);
      if (res.ok) {
        const json = await res.json();
        setTransactions(json.data || []);
        setTotal(json.pagination?.total || 0);
      }
    } catch (error) {
      console.error('Failed to fetch transactions:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleExport() {
    setExporting(true);
    try {
      const params = new URLSearchParams({
        limit: '1000',
        ...(gatewayFilter !== 'all' && { method: gatewayFilter }),
        ...(statusFilter !== 'all' && { status: statusFilter }),
        ...(startDate && { startDate }),
        ...(endDate && { endDate }),
      });
      const res = await fetch(`/api/payments/transactions?${params}`);
      if (res.ok) {
        const json = await res.json();
        const data = json.data || [];
        // Generate CSV
        const headers = ['ID', 'Order', 'Gateway', 'Amount', 'Currency', 'Status', 'Customer', 'Date'];
        const rows = data.map((tx: PaymentTransaction) => [
          tx.id,
          tx.order?.orderNumber || tx.orderId || '',
          tx.method,
          tx.amount,
          tx.currency,
          tx.status,
          tx.userId || '',
          tx.createdAt,
        ]);
        const csv = [headers.join(','), ...rows.map((r: string[]) => r.join(','))].join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `transactions-${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
      }
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setExporting(false);
    }
  }

  const clearFilters = useCallback(() => {
    setSearch('');
    setGatewayFilter('all');
    setStatusFilter('all');
    setStartDate('');
    setEndDate('');
    setPage(1);
  }, []);

  const totalPages = Math.ceil(total / limit);
  const hasActiveFilters = gatewayFilter !== 'all' || statusFilter !== 'all' || startDate || endDate;

  return (
    <div className="space-y-4">
      {/* Search & Filter Bar */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
              <Input
                placeholder="Search by ID, order number, gateway ref..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
                onKeyDown={(e) => e.key === 'Enter' && fetchTransactions()}
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              <Select value={gatewayFilter} onValueChange={(v) => { setGatewayFilter(v); setPage(1); }}>
                <SelectTrigger className="w-full sm:w-[140px]">
                  <SelectValue placeholder="Gateway" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Gateways</SelectItem>
                  <SelectItem value="bkash">bKash</SelectItem>
                  <SelectItem value="nagad">Nagad</SelectItem>
                  <SelectItem value="stripe">Stripe</SelectItem>
                  <SelectItem value="paypal">PayPal</SelectItem>
                  <SelectItem value="sslcommerz">SSLCommerz</SelectItem>
                  <SelectItem value="rocket">Rocket</SelectItem>
                  <SelectItem value="cod">Cash on Delivery</SelectItem>
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setPage(1); }}>
                <SelectTrigger className="w-full sm:w-[130px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="processing">Processing</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                  <SelectItem value="refunded">Refunded</SelectItem>
                  <SelectItem value="partially_refunded">Partial Refund</SelectItem>
                </SelectContent>
              </Select>
              <Button
                variant="outline"
                size="icon"
                className="size-9"
                onClick={() => setShowFilters(!showFilters)}
              >
                <Filter className="size-4" />
              </Button>
              <Button variant="outline" onClick={fetchTransactions}>
                <RefreshCw className="mr-2 size-4" />
                Refresh
              </Button>
              <Button variant="outline" onClick={handleExport} disabled={exporting}>
                <Download className="mr-2 size-4" />
                {exporting ? 'Exporting...' : 'Export'}
              </Button>
            </div>
          </div>

          {/* Extended Filters */}
          {showFilters && (
            <div className="mt-3 pt-3 border-t flex flex-col sm:flex-row gap-3 items-end">
              <div className="space-y-1 flex-1">
                <label className="text-xs font-medium text-muted-foreground">Start Date</label>
                <Input
                  type="date"
                  value={startDate}
                  onChange={(e) => { setStartDate(e.target.value); setPage(1); }}
                />
              </div>
              <div className="space-y-1 flex-1">
                <label className="text-xs font-medium text-muted-foreground">End Date</label>
                <Input
                  type="date"
                  value={endDate}
                  onChange={(e) => { setEndDate(e.target.value); setPage(1); }}
                />
              </div>
              {hasActiveFilters && (
                <Button variant="ghost" size="sm" onClick={clearFilters}>
                  <X className="mr-1 size-3" />
                  Clear
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Transactions Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[120px]">Transaction ID</TableHead>
                  <TableHead>Order</TableHead>
                  <TableHead>Gateway</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Currency</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="hidden md:table-cell">Customer</TableHead>
                  <TableHead className="hidden lg:table-cell">Date</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: 8 }).map((_, i) => (
                    <TableRow key={i}>
                      {Array.from({ length: 9 }).map((_, j) => (
                        <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : transactions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                      No transactions found
                    </TableCell>
                  </TableRow>
                ) : (
                  transactions.map((tx) => (
                    <TableRow
                      key={tx.id}
                      className="cursor-pointer hover:bg-muted/50"
                      onClick={() => { setSelectedTx(tx); setDetailOpen(true); }}
                    >
                      <TableCell className="font-medium text-sm font-mono">
                        {tx.id.slice(0, 12)}...
                      </TableCell>
                      <TableCell className="text-sm">
                        {tx.order?.orderNumber || tx.orderId || '—'}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={`text-xs capitalize ${getMethodBadge(tx.method)}`}>
                          {tx.method}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm font-bold">
                        {formatPriceShort(tx.amount)}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">{tx.currency}</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={`text-xs capitalize ${getStatusColor(tx.status)}`}>
                          {tx.status.replace('_', ' ')}
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden md:table-cell text-sm text-muted-foreground font-mono">
                        {tx.userId ? tx.userId.slice(0, 10) + '...' : '—'}
                      </TableCell>
                      <TableCell className="hidden lg:table-cell text-sm text-muted-foreground whitespace-nowrap">
                        {formatDateTime(tx.createdAt)}
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-8"
                          onClick={(e) => { e.stopPropagation(); setSelectedTx(tx); setDetailOpen(true); }}
                        >
                          <Eye className="size-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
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

      {/* Transaction Detail Dialog */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Transaction Details</DialogTitle>
            <DialogDescription>Payment transaction information</DialogDescription>
          </DialogHeader>
          {selectedTx && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Amount</p>
                  <p className="text-2xl font-bold text-emerald-600">{formatPriceShort(selectedTx.amount)}</p>
                </div>
                <Badge variant="secondary" className={`text-xs capitalize ${getStatusColor(selectedTx.status)}`}>
                  {selectedTx.status.replace('_', ' ')}
                </Badge>
              </div>
              <Separator />
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><span className="text-muted-foreground">Transaction ID:</span></div>
                <div className="font-mono text-xs break-all">{selectedTx.id}</div>
                <div><span className="text-muted-foreground">Order ID:</span></div>
                <div className="font-mono text-xs">{selectedTx.order?.orderNumber || selectedTx.orderId || '—'}</div>
                <div><span className="text-muted-foreground">Gateway:</span></div>
                <div className="capitalize">{selectedTx.method}</div>
                <div><span className="text-muted-foreground">Currency:</span></div>
                <div>{selectedTx.currency}</div>
                <div><span className="text-muted-foreground">Gateway Ref:</span></div>
                <div className="font-mono text-xs break-all">{selectedTx.gatewayRef || '—'}</div>
                <div><span className="text-muted-foreground">Refund Amount:</span></div>
                <div className={selectedTx.refundAmount > 0 ? 'text-red-600 font-medium' : ''}>
                  {selectedTx.refundAmount > 0 ? formatPriceShort(selectedTx.refundAmount) : '—'}
                </div>
                {selectedTx.refundReason && (
                  <>
                    <div><span className="text-muted-foreground">Refund Reason:</span></div>
                    <div>{selectedTx.refundReason}</div>
                  </>
                )}
                <div><span className="text-muted-foreground">Date:</span></div>
                <div>{formatDateTime(selectedTx.createdAt)}</div>
              </div>

              {/* Gateway Response */}
              {selectedTx.gatewayData && Object.keys(selectedTx.gatewayData).length > 0 && (
                <>
                  <Separator />
                  <div>
                    <p className="text-sm font-medium mb-2">Gateway Response</p>
                    <pre className="text-xs bg-muted/50 rounded-lg p-3 overflow-x-auto max-h-[200px] overflow-y-auto">
                      {JSON.stringify(selectedTx.gatewayData, null, 2)}
                    </pre>
                  </div>
                </>
              )}

              {/* Metadata */}
              {selectedTx.metadata && Object.keys(selectedTx.metadata).length > 0 && (
                <>
                  <Separator />
                  <div>
                    <p className="text-sm font-medium mb-2">Metadata</p>
                    <pre className="text-xs bg-muted/50 rounded-lg p-3 overflow-x-auto max-h-[150px] overflow-y-auto">
                      {JSON.stringify(selectedTx.metadata, null, 2)}
                    </pre>
                  </div>
                </>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default TransactionsTab;
