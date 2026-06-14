'use client';

import { Search, ArrowUpRight, ArrowDownRight, XCircle, RefreshCw, FileText, MoreHorizontal } from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatDate, formatPriceShort } from '@/lib/utils-ecommerce';
import type { SubscriptionItem } from './types';

interface SubscriptionsTabProps {
  subscriptions: SubscriptionItem[];
  loading: boolean;
  onRefresh: () => void;
}

export default function SubscriptionsTab({ subscriptions, loading, onRefresh }: SubscriptionsTabProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [invoiceOpen, setInvoiceOpen] = useState(false);
  const [selectedSub, setSelectedSub] = useState<SubscriptionItem | null>(null);

  const filtered = subscriptions.filter(s => {
    const matchSearch = s.tenantName.toLowerCase().includes(search.toLowerCase()) || s.planName.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || s.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleCancel = async (id: string) => {
    try {
      const res = await fetch(`/api/saas/subscriptions/${id}/cancel`, { method: 'POST' });
      if (res.ok) { toast.success('Subscription cancelled'); onRefresh(); }
    } catch { toast.error('Failed to cancel'); }
  };

  const handleReactivate = async (id: string) => {
    try {
      const res = await fetch(`/api/saas/subscriptions/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: 'active' }) });
      if (res.ok) { toast.success('Subscription reactivated'); onRefresh(); }
    } catch { toast.error('Failed to reactivate'); }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      active: 'default',
      trialing: 'secondary',
      past_due: 'destructive',
      canceled: 'outline',
      unpaid: 'destructive',
    };
    return <Badge variant={variants[status] || 'secondary'} className="text-xs capitalize">{status.replace('_', ' ')}</Badge>;
  };

  // Mock invoice data
  const MOCK_INVOICES = [
    { id: 'INV-001', amount: selectedSub?.amount || 0, status: 'paid', date: '2025-01-01', period: 'Jan 2025' },
    { id: 'INV-002', amount: selectedSub?.amount || 0, status: 'paid', date: '2025-02-01', period: 'Feb 2025' },
    { id: 'INV-003', amount: selectedSub?.amount || 0, status: 'pending', date: '2025-03-01', period: 'Mar 2025' },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="relative flex-1 w-full sm:w-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search subscriptions..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 sm:w-[300px]" />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[150px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="trialing">Trialing</SelectItem>
            <SelectItem value="past_due">Past Due</SelectItem>
            <SelectItem value="canceled">Canceled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto max-h-[500px] overflow-y-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tenant</TableHead>
                  <TableHead>Plan</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Start</TableHead>
                  <TableHead>End</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead className="w-[80px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-muted-foreground py-8">No subscriptions found</TableCell>
                  </TableRow>
                ) : (
                  filtered.map((sub) => (
                    <TableRow key={sub.id}>
                      <TableCell className="font-medium">{sub.tenantName}</TableCell>
                      <TableCell><Badge variant="secondary" className="text-xs capitalize">{sub.planName}</Badge></TableCell>
                      <TableCell>{getStatusBadge(sub.status)}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{formatDate(sub.currentPeriodStart)}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{formatDate(sub.currentPeriodEnd)}</TableCell>
                      <TableCell className="text-right font-medium">{formatPriceShort(sub.amount)}</TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => { setSelectedSub(sub); setInvoiceOpen(true); }}>
                              <FileText className="h-4 w-4 mr-2" /> View Invoices
                            </DropdownMenuItem>
                            {sub.status === 'active' || sub.status === 'trialing' ? (
                              <DropdownMenuItem onClick={() => handleCancel(sub.id)} className="text-red-600">
                                <XCircle className="h-4 w-4 mr-2" /> Cancel
                              </DropdownMenuItem>
                            ) : sub.status === 'canceled' ? (
                              <DropdownMenuItem onClick={() => handleReactivate(sub.id)}>
                                <RefreshCw className="h-4 w-4 mr-2" /> Reactivate
                              </DropdownMenuItem>
                            ) : null}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Invoice History Dialog */}
      <Dialog open={invoiceOpen} onOpenChange={setInvoiceOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Invoice History</DialogTitle>
            <DialogDescription>{selectedSub?.tenantName} - {selectedSub?.planName}</DialogDescription>
          </DialogHeader>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Invoice</TableHead>
                  <TableHead>Period</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {MOCK_INVOICES.map((inv) => (
                  <TableRow key={inv.id}>
                    <TableCell className="font-medium">{inv.id}</TableCell>
                    <TableCell className="text-sm">{inv.period}</TableCell>
                    <TableCell className="text-right">{formatPriceShort(inv.amount)}</TableCell>
                    <TableCell>
                      <Badge variant={inv.status === 'paid' ? 'default' : 'secondary'} className="text-xs capitalize">{inv.status}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
