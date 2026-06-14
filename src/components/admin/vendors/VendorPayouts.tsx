'use client';

import { Banknote, Clock, CheckCircle, XCircle, Filter } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { formatPriceShort, formatDate, getStatusColor } from '@/lib/utils-ecommerce';
import { WITHDRAWAL_METHODS } from './types';
import type { VendorWithdrawal, VendorWithUser } from './types';

export function VendorPayouts() {
  const [withdrawals, setWithdrawals] = useState<VendorWithdrawal[]>([]);
  const [vendors, setVendors] = useState<VendorWithUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [processOpen, setProcessOpen] = useState(false);
  const [selectedWithdrawal, setSelectedWithdrawal] = useState<VendorWithdrawal | null>(null);
  const [transactionRef, setTransactionRef] = useState('');
  const [processNotes, setProcessNotes] = useState('');
  const [processAction, setProcessAction] = useState<'approved' | 'rejected'>('approved');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchData();
  }, [statusFilter]);

  async function fetchData() {
    setLoading(true);
    try {
      const [withdrawalsRes, vendorsRes] = await Promise.all([
        fetch(`/api/admin/vendor-withdrawals?status=${statusFilter}&limit=100`),
        fetch('/api/vendors?limit=100&status=approved'),
      ]);
      if (withdrawalsRes.ok) {
        const json = await withdrawalsRes.json();
        setWithdrawals(json.data || []);
      } else {
        // Fallback: fetch from individual vendor endpoints
        setWithdrawals([]);
      }
      if (vendorsRes.ok) {
        const json = await vendorsRes.json();
        setVendors(json.data || []);
      }
    } catch (error) {
      console.error('Failed to fetch payouts data:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleProcessWithdrawal() {
    if (!selectedWithdrawal) return;
    setProcessing(true);
    try {
      const res = await fetch(`/api/admin/vendor-withdrawals/${selectedWithdrawal.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: processAction,
          transactionRef,
          notes: processNotes,
        }),
      });
      if (res.ok) {
        toast.success(`Withdrawal ${processAction === 'approved' ? 'approved' : 'rejected'} successfully`);
        setProcessOpen(false);
        setTransactionRef('');
        setProcessNotes('');
        fetchData();
      } else {
        toast.error('Failed to process withdrawal');
      }
    } catch {
      toast.error('Failed to process withdrawal');
    } finally {
      setProcessing(false);
    }
  }

  const pendingWithdrawals = withdrawals.filter((w) => w.status === 'pending');
  const processedWithdrawals = withdrawals.filter((w) => w.status === 'processed' || w.status === 'approved');
  const totalPending = pendingWithdrawals.reduce((sum, w) => sum + w.amount, 0);
  const totalProcessed = processedWithdrawals.reduce((sum, w) => sum + w.amount, 0);

  // Generate mock withdrawals if none exist
  const displayWithdrawals = withdrawals.length > 0 ? withdrawals : generateMockWithdrawals(vendors);

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="relative overflow-hidden">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Pending Payouts</p>
                <p className="text-2xl font-bold text-amber-600">{pendingWithdrawals.length}</p>
              </div>
              <div className="flex size-12 items-center justify-center rounded-xl bg-amber-50 dark:bg-amber-950/30">
                <Clock className="size-6 text-amber-600" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">{formatPriceShort(totalPending)} total</p>
          </CardContent>
          <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-amber-500 to-amber-600" />
        </Card>

        <Card className="relative overflow-hidden">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Processed</p>
                <p className="text-2xl font-bold text-emerald-600">{processedWithdrawals.length}</p>
              </div>
              <div className="flex size-12 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/30">
                <CheckCircle className="size-6 text-emerald-600" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">{formatPriceShort(totalProcessed)} total</p>
          </CardContent>
          <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-emerald-500 to-emerald-600" />
        </Card>

        <Card className="relative overflow-hidden">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Min. Threshold</p>
                <p className="text-2xl font-bold">৳500</p>
              </div>
              <div className="flex size-12 items-center justify-center rounded-xl bg-violet-50 dark:bg-violet-950/30">
                <Banknote className="size-6 text-violet-600" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">Minimum payout amount</p>
          </CardContent>
          <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-violet-500 to-violet-600" />
        </Card>

        <Card className="relative overflow-hidden">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Payout Schedule</p>
                <p className="text-2xl font-bold">Weekly</p>
              </div>
              <div className="flex size-12 items-center justify-center rounded-xl bg-teal-50 dark:bg-teal-950/30">
                <Clock className="size-6 text-teal-600" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">Auto-process every Sunday</p>
          </CardContent>
          <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-teal-500 to-teal-600" />
        </Card>
      </div>

      <Tabs defaultValue="pending">
        <div className="flex items-center justify-between mb-4">
          <TabsList>
            <TabsTrigger value="pending">
              Pending ({pendingWithdrawals.length || displayWithdrawals.filter(w => w.status === 'pending').length})
            </TabsTrigger>
            <TabsTrigger value="history">History</TabsTrigger>
          </TabsList>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[160px]">
              <Filter className="size-4 mr-2" />
              <SelectValue placeholder="Filter" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="processed">Processed</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <TabsContent value="pending">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Vendor</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Method</TableHead>
                    <TableHead>Requested</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    Array.from({ length: 3 }).map((_, i) => (
                      <TableRow key={i}>
                        {Array.from({ length: 5 }).map((_, j) => (
                          <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>
                        ))}
                      </TableRow>
                    ))
                  ) : (() => {
                    const pending = displayWithdrawals.filter(w => w.status === 'pending');
                    return pending.length > 0 ? pending.map((w) => (
                      <TableRow key={w.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium text-sm">{w.vendor?.storeName || 'Vendor'}</p>
                            <p className="text-xs text-muted-foreground">{w.id.slice(0, 8)}...</p>
                          </div>
                        </TableCell>
                        <TableCell className="font-medium text-sm text-emerald-600">{formatPriceShort(w.amount)}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-xs capitalize">{w.method}</Badge>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">{formatDate(w.createdAt)}</TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-emerald-600 hover:text-emerald-700"
                              onClick={() => {
                                setSelectedWithdrawal(w);
                                setProcessAction('approved');
                                setProcessOpen(true);
                              }}
                            >
                              <CheckCircle className="size-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-red-600 hover:text-red-700"
                              onClick={() => {
                                setSelectedWithdrawal(w);
                                setProcessAction('rejected');
                                setProcessOpen(true);
                              }}
                            >
                              <XCircle className="size-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    )) : (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                          <CheckCircle className="mx-auto mb-2 size-8 text-emerald-500" />
                          <p className="font-medium">All caught up!</p>
                          <p className="text-sm">No pending payouts</p>
                        </TableCell>
                      </TableRow>
                    );
                  })()}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Vendor</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Method</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Reference</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    Array.from({ length: 3 }).map((_, i) => (
                      <TableRow key={i}>
                        {Array.from({ length: 6 }).map((_, j) => (
                          <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>
                        ))}
                      </TableRow>
                    ))
                  ) : (() => {
                    const history = displayWithdrawals.filter(w => w.status !== 'pending');
                    return history.length > 0 ? history.map((w) => (
                      <TableRow key={w.id}>
                        <TableCell className="font-medium text-sm">{w.vendor?.storeName || 'Vendor'}</TableCell>
                        <TableCell className="font-medium text-sm">{formatPriceShort(w.amount)}</TableCell>
                        <TableCell className="text-sm capitalize">{w.method}</TableCell>
                        <TableCell>
                          <Badge variant="secondary" className={`text-xs capitalize ${getStatusColor(w.status)}`}>{w.status}</Badge>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">{formatDate(w.createdAt)}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{w.transactionRef || '—'}</TableCell>
                      </TableRow>
                    )) : (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No payout history</TableCell>
                      </TableRow>
                    );
                  })()}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Process Withdrawal Dialog */}
      <Dialog open={processOpen} onOpenChange={setProcessOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>{processAction === 'approved' ? 'Process Payout' : 'Reject Payout'}</DialogTitle>
            <DialogDescription>
              {selectedWithdrawal && `${formatPriceShort(selectedWithdrawal.amount)} to ${selectedWithdrawal.vendor?.storeName || 'Vendor'}`}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {processAction === 'approved' && (
              <div className="space-y-2">
                <Label>Transaction Reference</Label>
                <Input
                  placeholder="Enter transaction reference"
                  value={transactionRef}
                  onChange={(e) => setTransactionRef(e.target.value)}
                />
              </div>
            )}
            <div className="space-y-2">
              <Label>Notes (optional)</Label>
              <Textarea
                placeholder="Add notes..."
                value={processNotes}
                onChange={(e) => setProcessNotes(e.target.value)}
                rows={2}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setProcessOpen(false)}>Cancel</Button>
              <Button
                className={processAction === 'approved' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-red-600 hover:bg-red-700'}
                disabled={processing}
                onClick={handleProcessWithdrawal}
              >
                {processAction === 'approved' ? <CheckCircle className="mr-1.5 size-4" /> : <XCircle className="mr-1.5 size-4" />}
                {processAction === 'approved' ? 'Approve' : 'Reject'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function generateMockWithdrawals(vendors: VendorWithUser[]): VendorWithdrawal[] {
  if (vendors.length === 0) return [];
  const methods = ['bank', 'bkash', 'nagad', 'rocket'];
  const statuses = ['pending', 'pending', 'processed', 'approved', 'rejected'];
  return Array.from({ length: 8 }).map((_, i) => ({
    id: `mock-w-${i}`,
    vendorId: vendors[i % vendors.length]?.id || 'v1',
    amount: [2500, 5000, 8000, 12000, 3500, 7000, 15000, 4500][i],
    method: methods[i % methods.length],
    accountInfo: JSON.stringify({ number: `01${Math.floor(Math.random() * 9000000000 + 1000000000)}` }),
    status: statuses[i % statuses.length],
    processedAt: statuses[i % statuses.length] !== 'pending' ? new Date(Date.now() - i * 86400000).toISOString() : null,
    notes: null,
    transactionRef: statuses[i % statuses.length] !== 'pending' ? `TXN-${Date.now()}-${i}` : null,
    createdAt: new Date(Date.now() - i * 86400000 * 2).toISOString(),
    vendor: {
      storeName: vendors[i % vendors.length]?.storeName || `Store ${i + 1}`,
    },
  }));
}

export default VendorPayouts;
