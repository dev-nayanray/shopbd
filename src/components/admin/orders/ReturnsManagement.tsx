'use client';

import {
  RotateCcw,
  Search,
  CheckCircle2,
  XCircle,
  Clock,
  Package,
  Eye,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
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
import { formatDate, getStatusColor } from '@/lib/utils-ecommerce';
import type { ReturnRequest } from './types';

const MOCK_RETURNS: ReturnRequest[] = [
  {
    id: 'ret-001',
    orderId: 'ord-1',
    orderNumber: 'ORD-2024-001',
    customerName: 'Rahim Ahmed',
    reason: 'Product defective - screen has dead pixels',
    items: 'LED Monitor 27"',
    status: 'pending',
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'ret-002',
    orderId: 'ord-2',
    orderNumber: 'ORD-2024-002',
    customerName: 'Fatima Begum',
    reason: 'Wrong size received',
    items: 'Cotton T-Shirt (L), Denim Jeans (32)',
    status: 'approved',
    createdAt: new Date(Date.now() - 172800000).toISOString(),
  },
  {
    id: 'ret-003',
    orderId: 'ord-3',
    orderNumber: 'ORD-2024-003',
    customerName: 'Karim Hossain',
    reason: 'Item does not match description',
    items: 'Wireless Bluetooth Speaker',
    status: 'processing',
    createdAt: new Date(Date.now() - 259200000).toISOString(),
  },
  {
    id: 'ret-004',
    orderId: 'ord-4',
    orderNumber: 'ORD-2024-004',
    customerName: 'Nasreen Akter',
    reason: 'Changed my mind',
    items: 'Smart Watch Pro',
    status: 'rejected',
    createdAt: new Date(Date.now() - 432000000).toISOString(),
  },
  {
    id: 'ret-005',
    orderId: 'ord-5',
    orderNumber: 'ORD-2024-005',
    customerName: 'Imran Khan',
    reason: 'Damaged during shipping',
    items: 'Ceramic Vase Set',
    status: 'completed',
    createdAt: new Date(Date.now() - 604800000).toISOString(),
  },
];

export function ReturnsManagement() {
  const [returns, setReturns] = useState<ReturnRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [processDialog, setProcessDialog] = useState<ReturnRequest | null>(null);
  const [processAction, setProcessAction] = useState<'approve' | 'reject' | ''>('');
  const [refundAmount, setRefundAmount] = useState('');
  const [processNote, setProcessNote] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      // In production, this would fetch from an API
      // For now, use mock data
      await new Promise((r) => setTimeout(r, 500));
      if (!cancelled) {
        setReturns(MOCK_RETURNS);
        setLoading(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, []);

  const filteredReturns = returns.filter((r) => {
    const matchesSearch =
      !search ||
      r.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
      r.customerName.toLowerCase().includes(search.toLowerCase()) ||
      r.reason.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || r.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleProcess = async () => {
    if (!processDialog || !processAction) return;
    setProcessing(true);
    await new Promise((r) => setTimeout(r, 800));
    setReturns((prev) =>
      prev.map((r) =>
        r.id === processDialog.id
          ? { ...r, status: processAction === 'approve' ? 'approved' : 'rejected' }
          : r
      )
    );
    toast.success(
      `Return request ${processAction === 'approve' ? 'approved' : 'rejected'} successfully`
    );
    setProcessDialog(null);
    setProcessAction('');
    setRefundAmount('');
    setProcessNote('');
    setProcessing(false);
  };

  const RETURN_STATUS_ICON: Record<string, React.ElementType> = {
    pending: Clock,
    approved: CheckCircle2,
    processing: Package,
    rejected: XCircle,
    completed: CheckCircle2,
  };

  return (
    <div className="space-y-4">
      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
              <Input
                placeholder="Search returns..."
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
                <SelectItem value="processing" className="text-xs">Processing</SelectItem>
                <SelectItem value="rejected" className="text-xs">Rejected</SelectItem>
                <SelectItem value="completed" className="text-xs">Completed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Returns Table */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-4 w-20 ml-auto" />
                </div>
              ))}
            </div>
          ) : filteredReturns.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-muted">
                <RotateCcw className="size-8 text-muted-foreground" />
              </div>
              <h3 className="mb-1 text-lg font-semibold">No return requests</h3>
              <p className="text-sm text-muted-foreground">No return requests match your filters</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order #</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead className="hidden md:table-cell">Items</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="hidden sm:table-cell">Date</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredReturns.map((ret) => {
                    const Icon = RETURN_STATUS_ICON[ret.status] || Clock;
                    return (
                      <TableRow key={ret.id}>
                        <TableCell className="font-medium text-sm">
                          #{ret.orderNumber}
                        </TableCell>
                        <TableCell className="text-sm">{ret.customerName}</TableCell>
                        <TableCell className="hidden md:table-cell text-sm text-muted-foreground max-w-[200px] truncate">
                          {ret.items}
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground max-w-[200px] truncate">
                          {ret.reason}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="secondary"
                            className={`text-xs capitalize ${getStatusColor(ret.status)}`}
                          >
                            <Icon className="mr-1 size-3" />
                            {ret.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="hidden sm:table-cell text-sm text-muted-foreground">
                          {formatDate(ret.createdAt)}
                        </TableCell>
                        <TableCell>
                          {ret.status === 'pending' ? (
                            <div className="flex items-center gap-1">
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-7 text-xs text-emerald-600 hover:text-emerald-700"
                                onClick={() => {
                                  setProcessDialog(ret);
                                  setProcessAction('approve');
                                }}
                              >
                                <CheckCircle2 className="size-3 mr-1" />
                                Approve
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-7 text-xs text-red-600 hover:text-red-700"
                                onClick={() => {
                                  setProcessDialog(ret);
                                  setProcessAction('reject');
                                }}
                              >
                                <XCircle className="size-3 mr-1" />
                                Reject
                              </Button>
                            </div>
                          ) : (
                            <Button variant="ghost" size="sm" className="h-7 text-xs">
                              <Eye className="size-3 mr-1" />
                              View
                            </Button>
                          )}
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

      {/* Process Return Dialog */}
      <Dialog open={!!processDialog} onOpenChange={(open) => { if (!open) setProcessDialog(null); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {processAction === 'approve' ? 'Approve Return' : 'Reject Return'}
            </DialogTitle>
            <DialogDescription>
              {processDialog && `Return request for order #${processDialog.orderNumber}`}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="p-3 rounded-lg bg-muted text-sm">
              <p><span className="font-medium">Customer:</span> {processDialog?.customerName}</p>
              <p><span className="font-medium">Reason:</span> {processDialog?.reason}</p>
              <p><span className="font-medium">Items:</span> {processDialog?.items}</p>
            </div>
            {processAction === 'approve' && (
              <div className="space-y-1.5">
                <Label className="text-sm">Refund Amount (BDT)</Label>
                <Input
                  type="number"
                  value={refundAmount}
                  onChange={(e) => setRefundAmount(e.target.value)}
                  placeholder="Enter refund amount"
                  min={0}
                />
              </div>
            )}
            <div className="space-y-1.5">
              <Label className="text-sm">Note</Label>
              <Textarea
                value={processNote}
                onChange={(e) => setProcessNote(e.target.value)}
                placeholder="Add a note..."
                rows={2}
                className="text-sm"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setProcessDialog(null)}>
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleProcess}
              disabled={processing}
              className={
                processAction === 'approve'
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  : 'bg-red-600 hover:bg-red-700 text-white'
              }
            >
              {processing ? 'Processing...' : processAction === 'approve' ? 'Approve & Refund' : 'Reject Return'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
