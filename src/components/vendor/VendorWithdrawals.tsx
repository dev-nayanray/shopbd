'use client';

import {
  Wallet,
  ArrowDownCircle,
  Clock,
  CheckCircle,
  XCircle,
  ChevronLeft,
  ChevronRight,
  DollarSign,
  AlertCircle,
  Building2,
  Smartphone,
} from 'lucide-react';
import React, { useEffect, useState, useCallback } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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
import { formatPriceShort, formatDate, formatDateTime, getStatusColor } from '@/lib/utils-ecommerce';
import { useAuthStore } from '@/stores/auth-store';

interface WithdrawalData {
  id: string;
  vendorId: string;
  amount: number;
  method: string;
  accountInfo: any;
  status: string;
  processedAt: string | null;
  notes: string | null;
  transactionRef: string | null;
  createdAt: string;
}

interface EarningsInfo {
  totalEarnings: number;
  totalWithdrawn: number;
  totalPending: number;
  available: number;
  balance: number;
  commissionRate: number;
}

export function VendorWithdrawals() {
  const [withdrawals, setWithdrawals] = useState<WithdrawalData[]>([]);
  const [earnings, setEarnings] = useState<EarningsInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [requestDialogOpen, setRequestDialogOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState('');
  const limit = 10;
  const { user } = useAuthStore();
  const vendorId = user?.vendorProfile?.id;

  const fetchWithdrawals = useCallback(async () => {
    if (!vendorId) return;
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
      });
      if (statusFilter) params.set('status', statusFilter);

      const res = await fetch(`/api/vendors/${vendorId}/withdrawals?${params}`);
      if (res.ok) {
        const data = await res.json();
        setWithdrawals(data.data);
        setTotalPages(data.pagination.totalPages);
        setTotal(data.pagination.total);
      }
    } catch (error) {
      console.error('Failed to fetch withdrawals:', error);
      toast.error('Failed to load withdrawals');
    } finally {
      setLoading(false);
    }
  }, [vendorId, page, statusFilter]);

  const fetchEarnings = useCallback(async () => {
    if (!vendorId) return;
    try {
      const res = await fetch(`/api/vendors/${vendorId}/earnings`);
      if (res.ok) {
        const data = await res.json();
        setEarnings(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch earnings:', error);
    }
  }, [vendorId]);

  useEffect(() => {
    fetchWithdrawals();
  }, [fetchWithdrawals]);

  useEffect(() => {
    fetchEarnings();
  }, [fetchEarnings]);

  const getWithdrawalStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="size-4 text-yellow-500" />;
      case 'approved':
      case 'processed': return <CheckCircle className="size-4 text-green-500" />;
      case 'rejected': return <XCircle className="size-4 text-red-500" />;
      default: return <Clock className="size-4 text-gray-500" />;
    }
  };

  const getMethodLabel = (method: string) => {
    switch (method) {
      case 'bank': return 'Bank Transfer';
      case 'bkash': return 'bKash';
      case 'nagad': return 'Nagad';
      case 'rocket': return 'Rocket';
      default: return method;
    }
  };

  const getMethodIcon = (method: string) => {
    switch (method) {
      case 'bank': return <Building2 className="size-4" />;
      case 'bkash':
      case 'nagad':
      case 'rocket': return <Smartphone className="size-4" />;
      default: return <Wallet className="size-4" />;
    }
  };

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Withdrawals</h1>
          <p className="text-muted-foreground">
            Request withdrawals and track your payment history.
          </p>
        </div>
        <Button
          className="bg-amber-600 hover:bg-amber-700 text-white"
          onClick={() => setRequestDialogOpen(true)}
          disabled={!earnings || earnings.available < 500}
        >
          <ArrowDownCircle className="mr-2 size-4" />
          Request Withdrawal
        </Button>
      </div>

      {/* Balance Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-amber-200 dark:border-amber-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Current Balance</p>
                <p className="text-2xl font-bold text-amber-600">
                  {earnings ? formatPriceShort(earnings.balance) : '৳0'}
                </p>
              </div>
              <div className="flex size-12 items-center justify-center rounded-xl bg-amber-50 dark:bg-amber-950/30">
                <Wallet className="size-6 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Available</p>
                <p className="text-2xl font-bold text-emerald-600">
                  {earnings ? formatPriceShort(earnings.available) : '৳0'}
                </p>
              </div>
              <div className="flex size-12 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/30">
                <DollarSign className="size-6 text-emerald-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Pending</p>
                <p className="text-2xl font-bold text-orange-600">
                  {earnings ? formatPriceShort(earnings.totalPending) : '৳0'}
                </p>
              </div>
              <div className="flex size-12 items-center justify-center rounded-xl bg-orange-50 dark:bg-orange-950/30">
                <Clock className="size-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Withdrawn</p>
                <p className="text-2xl font-bold text-teal-600">
                  {earnings ? formatPriceShort(earnings.totalWithdrawn) : '৳0'}
                </p>
              </div>
              <div className="flex size-12 items-center justify-center rounded-xl bg-teal-50 dark:bg-teal-950/30">
                <CheckCircle className="size-6 text-teal-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Min withdrawal notice */}
      <Card className="border-amber-200 bg-amber-50 dark:bg-amber-950/20 dark:border-amber-800">
        <CardContent className="p-4 flex items-center gap-3">
          <AlertCircle className="size-5 text-amber-600 shrink-0" />
          <div className="text-sm">
            <p className="font-medium text-amber-900 dark:text-amber-200">Withdrawal Policy</p>
            <p className="text-amber-700 dark:text-amber-400">
              Minimum withdrawal amount is ৳500. Processing time: 3-5 business days for bank transfer, 24-48 hours for mobile banking.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Filter */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Select value={statusFilter || 'all'} onValueChange={(v) => {
              setStatusFilter(v === 'all' ? '' : v);
              setPage(1);
            }}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="All Statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="processed">Processed</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Withdrawal History */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Withdrawal History</CardTitle>
          <CardDescription>All your withdrawal requests and their status</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-4 w-20 ml-auto" />
                </div>
              ))}
            </div>
          ) : withdrawals.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-amber-50 dark:bg-amber-950/30">
                <ArrowDownCircle className="size-8 text-amber-600" />
              </div>
              <h3 className="mb-1 text-lg font-semibold">No withdrawals yet</h3>
              <p className="text-sm text-muted-foreground">
                Your withdrawal history will appear here
              </p>
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Method</TableHead>
                    <TableHead>Account</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="hidden md:table-cell">Processed</TableHead>
                    <TableHead className="hidden lg:table-cell">Reference</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {withdrawals.map((w) => (
                    <TableRow key={w.id}>
                      <TableCell className="text-sm">
                        {formatDate(w.createdAt)}
                      </TableCell>
                      <TableCell className="font-medium text-sm">
                        {formatPriceShort(w.amount)}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5">
                          {getMethodIcon(w.method)}
                          <span className="text-sm">{getMethodLabel(w.method)}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground max-w-[150px] truncate">
                        {typeof w.accountInfo === 'string'
                          ? w.accountInfo
                          : JSON.stringify(w.accountInfo)}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="secondary"
                          className={`text-xs capitalize ${getStatusColor(w.status)}`}
                        >
                          <span className="mr-1">{getWithdrawalStatusIcon(w.status)}</span>
                          {w.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden md:table-cell text-sm text-muted-foreground">
                        {w.processedAt ? formatDate(w.processedAt) : '-'}
                      </TableCell>
                      <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">
                        {w.transactionRef || '-'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Pagination */}
              <div className="flex items-center justify-between border-t p-4">
                <p className="text-sm text-muted-foreground">
                  Page {page} of {totalPages} ({total} withdrawals)
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page <= 1}
                  >
                    <ChevronLeft className="size-4" />
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page >= totalPages}
                  >
                    Next
                    <ChevronRight className="size-4" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Request Withdrawal Dialog */}
      <Dialog open={requestDialogOpen} onOpenChange={setRequestDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Request Withdrawal</DialogTitle>
            <DialogDescription>
              Withdraw funds from your available balance. Minimum ৳500.
            </DialogDescription>
          </DialogHeader>
          <WithdrawalRequestForm
            vendorId={vendorId || ''}
            available={earnings?.available || 0}
            onSuccess={() => {
              setRequestDialogOpen(false);
              fetchWithdrawals();
              fetchEarnings();
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}

function WithdrawalRequestForm({
  vendorId,
  available,
  onSuccess,
}: {
  vendorId: string;
  available: number;
  onSuccess: () => void;
}) {
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    amount: '',
    method: 'bank',
    accountInfo: '',
    bankName: '',
    bankBranch: '',
    accountNumber: '',
    routingNumber: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vendorId) {
      toast.error('Vendor ID not found');
      return;
    }

    const amount = parseFloat(form.amount);
    if (isNaN(amount) || amount < 500) {
      toast.error('Minimum withdrawal amount is ৳500');
      return;
    }
    if (amount > available) {
      toast.error('Insufficient balance');
      return;
    }

    setSubmitting(true);
    try {
      let accountInfo: any;
      if (form.method === 'bank') {
        accountInfo = {
          bankName: form.bankName,
          branch: form.bankBranch,
          accountNumber: form.accountNumber,
          routingNumber: form.routingNumber,
        };
      } else {
        accountInfo = { number: form.accountInfo };
      }

      const res = await fetch(`/api/vendors/${vendorId}/withdrawals`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount,
          method: form.method,
          accountInfo,
        }),
      });

      if (res.ok) {
        toast.success('Withdrawal request submitted successfully');
        onSuccess();
      } else {
        const data = await res.json();
        toast.error(data.error || 'Failed to submit withdrawal request');
      }
    } catch {
      toast.error('Failed to submit withdrawal request');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Available Balance */}
      <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/30 text-center">
        <p className="text-xs text-amber-600 dark:text-amber-400">Available Balance</p>
        <p className="text-xl font-bold text-amber-700 dark:text-amber-300">{formatPriceShort(available)}</p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="amount">Amount (৳) *</Label>
        <Input
          id="amount"
          type="number"
          value={form.amount}
          onChange={(e) => setForm({ ...form, amount: e.target.value })}
          placeholder="Enter amount (min 500)"
          min="500"
          max={available}
          required
        />
        <p className="text-xs text-muted-foreground">Minimum: ৳500</p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="method">Withdrawal Method *</Label>
        <Select value={form.method} onValueChange={(v) => setForm({ ...form, method: v })}>
          <SelectTrigger>
            <SelectValue placeholder="Select method" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="bank">Bank Transfer</SelectItem>
            <SelectItem value="bkash">bKash</SelectItem>
            <SelectItem value="nagad">Nagad</SelectItem>
            <SelectItem value="rocket">Rocket</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {form.method === 'bank' ? (
        <div className="space-y-3">
          <div className="space-y-2">
            <Label htmlFor="bankName">Bank Name *</Label>
            <Input
              id="bankName"
              value={form.bankName}
              onChange={(e) => setForm({ ...form, bankName: e.target.value })}
              placeholder="e.g. Dutch-Bangla Bank"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="bankBranch">Branch *</Label>
            <Input
              id="bankBranch"
              value={form.bankBranch}
              onChange={(e) => setForm({ ...form, bankBranch: e.target.value })}
              placeholder="e.g. Dhanmondi Branch"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="accountNumber">Account Number *</Label>
            <Input
              id="accountNumber"
              value={form.accountNumber}
              onChange={(e) => setForm({ ...form, accountNumber: e.target.value })}
              placeholder="Enter account number"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="routingNumber">Routing Number</Label>
            <Input
              id="routingNumber"
              value={form.routingNumber}
              onChange={(e) => setForm({ ...form, routingNumber: e.target.value })}
              placeholder="Enter routing number"
            />
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <Label htmlFor="accountInfo">
            {form.method === 'bkash' ? 'bKash' : form.method === 'nagad' ? 'Nagad' : 'Rocket'} Number *
          </Label>
          <Input
            id="accountInfo"
            value={form.accountInfo}
            onChange={(e) => setForm({ ...form, accountInfo: e.target.value })}
            placeholder="01XXXXXXXXX"
            required
          />
        </div>
      )}

      <DialogFooter>
        <Button type="submit" disabled={submitting} className="bg-amber-600 hover:bg-amber-700 text-white">
          {submitting ? 'Submitting...' : 'Submit Request'}
        </Button>
      </DialogFooter>
    </form>
  );
}

export default VendorWithdrawals;
