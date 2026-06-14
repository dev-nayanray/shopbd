'use client';

import {
  RotateCcw,
  Search,
  AlertTriangle,
  CheckCircle2,
  DollarSign,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import { Textarea } from '@/components/ui/textarea';
import { formatPriceShort, formatDateTime, getStatusColor } from '@/lib/utils-ecommerce';
import type { PaymentTransaction, Order } from '@/types';

export function AdminPaymentRefunds() {
  const [transactions, setTransactions] = useState<PaymentTransaction[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [refundDialogOpen, setRefundDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [refundForm, setRefundForm] = useState({
    paymentId: '',
    orderId: '',
    amount: '',
    reason: '',
  });
  const limit = 15;

  useEffect(() => {
    fetchTransactions();
  }, [page]);

  useEffect(() => {
    fetchOrders();
  }, []);

  async function fetchTransactions() {
    setLoading(true);
    try {
      const res = await fetch(`/api/payments/transactions?page=${page}&limit=${limit}`);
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

  async function fetchOrders() {
    try {
      const res = await fetch('/api/admin/orders?limit=50');
      if (res.ok) {
        const json = await res.json();
        setOrders(json.orders || json.data || []);
      }
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    }
  }

  async function handleRefund() {
    if (!refundForm.paymentId || !refundForm.amount || !refundForm.reason) {
      toast.error('Please fill in all required fields');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/payments/refund', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paymentId: refundForm.paymentId,
          orderId: refundForm.orderId || undefined,
          amount: parseFloat(refundForm.amount),
          reason: refundForm.reason,
        }),
      });
      if (res.ok) {
        toast.success('Refund processed successfully');
        setRefundDialogOpen(false);
        setRefundForm({ paymentId: '', orderId: '', amount: '', reason: '' });
        fetchTransactions();
      } else {
        const json = await res.json();
        toast.error(json.error || 'Failed to process refund');
      }
    } catch {
      toast.error('Failed to process refund');
    } finally {
      setSubmitting(false);
    }
  }

  const totalPages = Math.ceil(total / limit);
  const refundedTransactions = transactions.filter((tx) => tx.refundAmount > 0 || tx.status === 'refunded');
  const totalRefunded = transactions.reduce((sum, tx) => sum + tx.refundAmount, 0);

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Refunds</h1>
          <p className="text-muted-foreground">Process and track payment refunds</p>
        </div>
        <Button className="bg-amber-600 hover:bg-amber-700" onClick={() => setRefundDialogOpen(true)}>
          <RotateCcw className="mr-2 size-4" />
          Process Refund
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="relative overflow-hidden">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Refunded</p>
                <p className="text-2xl font-bold text-red-600">{formatPriceShort(totalRefunded)}</p>
              </div>
              <div className="flex size-12 items-center justify-center rounded-xl bg-red-50 dark:bg-red-950/30">
                <RotateCcw className="size-6 text-red-600" />
              </div>
            </div>
          </CardContent>
          <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-red-500 to-red-600" />
        </Card>
        <Card className="relative overflow-hidden">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Refund Count</p>
                <p className="text-2xl font-bold">{refundedTransactions.length}</p>
              </div>
              <div className="flex size-12 items-center justify-center rounded-xl bg-amber-50 dark:bg-amber-950/30">
                <AlertTriangle className="size-6 text-amber-600" />
              </div>
            </div>
          </CardContent>
          <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-amber-500 to-amber-600" />
        </Card>
        <Card className="relative overflow-hidden">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Successful</p>
                <p className="text-2xl font-bold text-emerald-600">
                  {refundedTransactions.filter((tx) => tx.status === 'refunded').length}
                </p>
              </div>
              <div className="flex size-12 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/30">
                <CheckCircle2 className="size-6 text-emerald-600" />
              </div>
            </div>
          </CardContent>
          <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-emerald-500 to-emerald-600" />
        </Card>
      </div>

      {/* Refunded Transactions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Refund History</CardTitle>
          <CardDescription>All processed refunds</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Transaction</TableHead>
                <TableHead>Original Amount</TableHead>
                <TableHead>Refund Amount</TableHead>
                <TableHead>Method</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    {Array.from({ length: 7 }).map((_, j) => (
                      <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>
                    ))}
                  </TableRow>
                ))
              ) : transactions.filter((tx) => tx.refundAmount > 0 || tx.status === 'refunded').length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    <RotateCcw className="mx-auto mb-2 size-8 text-muted-foreground/50" />
                    No refunds processed yet
                  </TableCell>
                </TableRow>
              ) : (
                transactions
                  .filter((tx) => tx.refundAmount > 0 || tx.status === 'refunded')
                  .map((tx) => (
                    <TableRow key={tx.id}>
                      <TableCell className="font-mono text-xs">{tx.id.slice(0, 12)}...</TableCell>
                      <TableCell className="text-sm">{formatPriceShort(tx.amount)}</TableCell>
                      <TableCell className="text-sm font-bold text-red-600">{formatPriceShort(tx.refundAmount)}</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="text-xs capitalize">{tx.method}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={`text-xs capitalize ${getStatusColor(tx.status)}`}>
                          {tx.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground max-w-[150px] truncate">
                        {tx.refundReason || '—'}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                        {tx.refundedAt ? formatDateTime(tx.refundedAt) : formatDateTime(tx.createdAt)}
                      </TableCell>
                    </TableRow>
                  ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Process Refund Dialog */}
      <Dialog open={refundDialogOpen} onOpenChange={setRefundDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Process Refund</DialogTitle>
            <DialogDescription>Issue a refund for a payment</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Payment ID *</Label>
              <Input
                value={refundForm.paymentId}
                onChange={(e) => setRefundForm({ ...refundForm, paymentId: e.target.value })}
                placeholder="Enter payment transaction ID"
              />
            </div>
            <div className="space-y-2">
              <Label>Order ID (optional)</Label>
              <Input
                value={refundForm.orderId}
                onChange={(e) => setRefundForm({ ...refundForm, orderId: e.target.value })}
                placeholder="Enter order ID"
              />
            </div>
            <div className="space-y-2">
              <Label>Refund Amount (৳) *</Label>
              <Input
                type="number"
                min="1"
                value={refundForm.amount}
                onChange={(e) => setRefundForm({ ...refundForm, amount: e.target.value })}
                placeholder="Enter refund amount"
              />
            </div>
            <div className="space-y-2">
              <Label>Reason *</Label>
              <Select value={refundForm.reason} onValueChange={(v) => setRefundForm({ ...refundForm, reason: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select refund reason" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="customer_request">Customer Request</SelectItem>
                  <SelectItem value="damaged">Damaged Product</SelectItem>
                  <SelectItem value="wrong_item">Wrong Item</SelectItem>
                  <SelectItem value="not_received">Not Received</SelectItem>
                  <SelectItem value="duplicate">Duplicate Payment</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="rounded-lg border border-amber-200 bg-amber-50 dark:bg-amber-950/20 dark:border-amber-900/30 p-3">
              <div className="flex items-start gap-2">
                <AlertTriangle className="size-4 text-amber-600 mt-0.5 shrink-0" />
                <p className="text-sm text-amber-800 dark:text-amber-400">
                  This action will process a refund. The customer will be notified automatically.
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setRefundDialogOpen(false)}>Cancel</Button>
              <Button
                className="bg-amber-600 hover:bg-amber-700"
                disabled={submitting}
                onClick={handleRefund}
              >
                {submitting ? 'Processing...' : 'Process Refund'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default AdminPaymentRefunds;
