'use client';

import {
  RotateCcw,
  Search,
  Plus,
  CheckCircle2,
  XCircle,
  Clock,
  DollarSign,
} from 'lucide-react';
import React, { useEffect, useState, useCallback } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
import { Textarea } from '@/components/ui/textarea';
import { formatPriceShort, formatDate, getStatusColor } from '@/lib/utils-ecommerce';
import type { RefundRecord } from './types';

const REFUND_STATUS_ICON: Record<string, React.ElementType> = {
  pending: Clock,
  approved: CheckCircle2,
  rejected: XCircle,
  processed: CheckCircle2,
};

export function RefundsTab() {
  const [refunds, setRefunds] = useState<RefundRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [createDialog, setCreateDialog] = useState(false);
  const [newRefund, setNewRefund] = useState({
    orderId: '',
    amount: '',
    reason: '',
  });
  const [creating, setCreating] = useState(false);

  const fetchRefunds = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/orders?limit=100');
      if (res.ok) {
        const data = await res.json();
        // Build refund records from orders with refund status
        const refundOrders = data.orders
          ?.filter((o: { paymentStatus: string }) =>
            ['refunded', 'partially_refunded'].includes(o.paymentStatus)
          )
          ?.map((o: { id: string; orderNumber: string; totalAmount: number; paymentStatus: string; createdAt: string }) => ({
            id: `ref-${o.id}`,
            orderId: o.id,
            orderNumber: o.orderNumber,
            amount: o.totalAmount * (o.paymentStatus === 'refunded' ? 1 : 0.5),
            reason: 'Customer request',
            status: 'processed',
            bankAccount: null,
            bankName: null,
            transactionId: `TXN-${Date.now()}`,
            processedAt: o.createdAt,
            createdAt: o.createdAt,
          })) || [];
        setRefunds(refundOrders);
      }
    } catch {
      console.error('Failed to fetch refunds');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRefunds();
  }, [fetchRefunds]);

  const filteredRefunds = refunds.filter((r) => {
    const matchesSearch =
      !search ||
      r.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
      r.reason.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || r.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleCreateRefund = async () => {
    if (!newRefund.orderId || !newRefund.amount || !newRefund.reason) {
      toast.error('All fields are required');
      return;
    }
    setCreating(true);
    try {
      const res = await fetch('/api/payments/refund', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paymentId: newRefund.orderId,
          amount: parseFloat(newRefund.amount),
          reason: newRefund.reason,
          adminId: 'admin',
        }),
      });
      if (res.ok) {
        toast.success('Refund created successfully');
        setCreateDialog(false);
        setNewRefund({ orderId: '', amount: '', reason: '' });
        fetchRefunds();
      } else {
        toast.error('Failed to create refund');
      }
    } catch {
      toast.error('Failed to create refund');
    } finally {
      setCreating(false);
    }
  };

  const totalRefunded = refunds
    .filter((r) => r.status === 'processed')
    .reduce((sum, r) => sum + r.amount, 0);

  const pendingRefunds = refunds.filter((r) => r.status === 'pending');
  const pendingAmount = pendingRefunds.reduce((sum, r) => sum + r.amount, 0);

  return (
    <div className="space-y-4">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-50 dark:bg-emerald-950/30">
                <DollarSign className="size-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Total Refunded</p>
                <p className="text-lg font-bold">{formatPriceShort(totalRefunded)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-yellow-50 dark:bg-yellow-950/30">
                <Clock className="size-5 text-yellow-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Pending</p>
                <p className="text-lg font-bold">{formatPriceShort(pendingAmount)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-950/30">
                <RotateCcw className="size-5 text-blue-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Total Refunds</p>
                <p className="text-lg font-bold">{refunds.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-red-50 dark:bg-red-950/30">
                <XCircle className="size-5 text-red-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Rejected</p>
                <p className="text-lg font-bold">{refunds.filter((r) => r.status === 'rejected').length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
              <Input
                placeholder="Search refunds..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[150px] h-9 text-xs">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all" className="text-xs">All Statuses</SelectItem>
                <SelectItem value="pending" className="text-xs">Pending</SelectItem>
                <SelectItem value="approved" className="text-xs">Approved</SelectItem>
                <SelectItem value="processed" className="text-xs">Processed</SelectItem>
                <SelectItem value="rejected" className="text-xs">Rejected</SelectItem>
              </SelectContent>
            </Select>
            <Button
              size="sm"
              className="bg-emerald-600 hover:bg-emerald-700 text-white gap-1"
              onClick={() => setCreateDialog(true)}
            >
              <Plus className="size-3.5" />
              Create Refund
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Refunds Table */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-4 w-32 ml-auto" />
                </div>
              ))}
            </div>
          ) : filteredRefunds.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-muted">
                <RotateCcw className="size-8 text-muted-foreground" />
              </div>
              <h3 className="mb-1 text-lg font-semibold">No refunds found</h3>
              <p className="text-sm text-muted-foreground">No refund records match your filters</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order #</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="hidden md:table-cell">Transaction ID</TableHead>
                    <TableHead className="hidden sm:table-cell">Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRefunds.map((refund) => {
                    const Icon = REFUND_STATUS_ICON[refund.status] || Clock;
                    return (
                      <TableRow key={refund.id}>
                        <TableCell className="font-medium text-sm">
                          #{refund.orderNumber}
                        </TableCell>
                        <TableCell className="text-sm font-medium">
                          {formatPriceShort(refund.amount)}
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground max-w-[200px] truncate">
                          {refund.reason}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="secondary"
                            className={`text-xs capitalize ${getStatusColor(refund.status)}`}
                          >
                            <Icon className="mr-1 size-3" />
                            {refund.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="hidden md:table-cell text-xs font-mono text-muted-foreground">
                          {refund.transactionId || '—'}
                        </TableCell>
                        <TableCell className="hidden sm:table-cell text-sm text-muted-foreground">
                          {refund.processedAt ? formatDate(refund.processedAt) : formatDate(refund.createdAt)}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create Refund Dialog */}
      <Dialog open={createDialog} onOpenChange={setCreateDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Create Refund</DialogTitle>
            <DialogDescription>
              Process a new refund for an order.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1.5">
              <Label className="text-sm">Order ID</Label>
              <Input
                value={newRefund.orderId}
                onChange={(e) => setNewRefund((prev) => ({ ...prev, orderId: e.target.value }))}
                placeholder="Enter order ID"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm">Refund Amount (BDT)</Label>
              <Input
                type="number"
                value={newRefund.amount}
                onChange={(e) => setNewRefund((prev) => ({ ...prev, amount: e.target.value }))}
                placeholder="Enter amount"
                min={0}
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm">Reason</Label>
              <Textarea
                value={newRefund.reason}
                onChange={(e) => setNewRefund((prev) => ({ ...prev, reason: e.target.value }))}
                placeholder="Enter refund reason..."
                rows={2}
                className="text-sm"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setCreateDialog(false)}>
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleCreateRefund}
              disabled={creating || !newRefund.orderId || !newRefund.amount || !newRefund.reason}
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              {creating ? 'Processing...' : 'Process Refund'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
