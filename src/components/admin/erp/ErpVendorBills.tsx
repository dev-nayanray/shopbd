'use client';

import { Plus, Search, Receipt, DollarSign } from 'lucide-react';
import React, { useEffect, useState, useCallback } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { BILL_STATUS_COLORS, formatCurrency } from './types';
import type { VendorBill } from './types';

export function ErpVendorBills() {
  const [bills, setBills] = useState<VendorBill[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showDialog, setShowDialog] = useState(false);
  const [showPayDialog, setShowPayDialog] = useState<VendorBill | null>(null);
  const [payAmount, setPayAmount] = useState(0);
  const [form, setForm] = useState({ billNumber: '', vendorId: '', billDate: new Date().toISOString().split('T')[0], dueDate: '', subtotal: 0, taxAmount: 0 });

  const fetchBills = useCallback(async () => {
    try {
      const res = await fetch('/api/erp/vendor-bills');
      if (res.ok) {
        const json = await res.json();
        setBills(json.bills || json.data || []);
      }
    } catch { toast.error('Failed to fetch vendor bills'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchBills(); }, [fetchBills]);

  const filtered = bills.filter((b) =>
    b.billNumber.toLowerCase().includes(search.toLowerCase())
  );

  const handleCreate = async () => {
    try {
      const res = await fetch('/api/erp/vendor-bills', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, totalAmount: form.subtotal + form.taxAmount, billDate: new Date(form.billDate).toISOString(), dueDate: new Date(form.dueDate).toISOString() }),
      });
      if (res.ok) {
        toast.success('Bill created');
        setShowDialog(false);
        setForm({ billNumber: '', vendorId: '', billDate: new Date().toISOString().split('T')[0], dueDate: '', subtotal: 0, taxAmount: 0 });
        fetchBills();
      }
    } catch { toast.error('Failed to create bill'); }
  };

  const handlePay = async () => {
    if (!showPayDialog) return;
    try {
      const res = await fetch(`/api/erp/vendor-bills`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: showPayDialog.id, paidAmount: payAmount, status: payAmount >= showPayDialog.totalAmount - showPayDialog.paidAmount ? 'paid' : 'approved' }),
      });
      if (res.ok) {
        toast.success('Payment recorded');
        setShowPayDialog(null);
        fetchBills();
      }
    } catch { toast.error('Failed to record payment'); }
  };

  if (loading) return <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12" />)}</div>;

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="relative max-w-md flex-1">
          <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
          <Input placeholder="Search bills..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-9" />
        </div>
        <Button onClick={() => setShowDialog(true)} className="gap-1.5"><Plus className="size-4" /> New Bill</Button>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Bill #</TableHead>
              <TableHead>Vendor</TableHead>
              <TableHead>Bill Date</TableHead>
              <TableHead>Due Date</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead className="text-right">Paid</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((b) => (
              <TableRow key={b.id}>
                <TableCell className="font-mono text-sm">{b.billNumber}</TableCell>
                <TableCell>{b.vendorId || '—'}</TableCell>
                <TableCell className="text-sm">{new Date(b.billDate).toLocaleDateString()}</TableCell>
                <TableCell className="text-sm">{new Date(b.dueDate).toLocaleDateString()}</TableCell>
                <TableCell className="text-right font-mono">{formatCurrency(b.totalAmount)}</TableCell>
                <TableCell className="text-right font-mono text-emerald-600">{formatCurrency(b.paidAmount)}</TableCell>
                <TableCell><Badge className={BILL_STATUS_COLORS[b.status] || ''}>{b.status}</Badge></TableCell>
                <TableCell className="text-right">
                  {b.status !== 'paid' && b.status !== 'cancelled' && (
                    <Button variant="ghost" size="icon" className="size-7" onClick={() => { setShowPayDialog(b); setPayAmount(b.totalAmount - b.paidAmount); }}>
                      <DollarSign className="size-3.5 text-emerald-500" />
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow><TableCell colSpan={8} className="text-center py-8 text-muted-foreground">No vendor bills found</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </Card>

      {/* Create Bill Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>Create Vendor Bill</DialogTitle><DialogDescription>Record a new vendor bill</DialogDescription></DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Bill Number</Label><Input value={form.billNumber} onChange={(e) => setForm((f) => ({ ...f, billNumber: e.target.value }))} placeholder="e.g., VB-001" /></div>
              <div className="space-y-2"><Label>Vendor ID</Label><Input value={form.vendorId} onChange={(e) => setForm((f) => ({ ...f, vendorId: e.target.value }))} placeholder="Vendor reference" /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Bill Date</Label><Input type="date" value={form.billDate} onChange={(e) => setForm((f) => ({ ...f, billDate: e.target.value }))} /></div>
              <div className="space-y-2"><Label>Due Date</Label><Input type="date" value={form.dueDate} onChange={(e) => setForm((f) => ({ ...f, dueDate: e.target.value }))} /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Subtotal</Label><Input type="number" value={form.subtotal || ''} onChange={(e) => setForm((f) => ({ ...f, subtotal: parseFloat(e.target.value) || 0 }))} /></div>
              <div className="space-y-2"><Label>Tax</Label><Input type="number" value={form.taxAmount || ''} onChange={(e) => setForm((f) => ({ ...f, taxAmount: parseFloat(e.target.value) || 0 }))} /></div>
            </div>
            <div className="text-right text-sm font-medium">Total: {formatCurrency(form.subtotal + form.taxAmount)}</div>
            <Button onClick={handleCreate} className="w-full" disabled={!form.billNumber || !form.dueDate}>Create Bill</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Pay Dialog */}
      <Dialog open={!!showPayDialog} onOpenChange={() => setShowPayDialog(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Record Payment</DialogTitle><DialogDescription>Record a payment for bill {showPayDialog?.billNumber}</DialogDescription></DialogHeader>
          <div className="space-y-4">
            <div className="text-sm"><span className="text-muted-foreground">Total Amount:</span> <span className="font-semibold">{showPayDialog ? formatCurrency(showPayDialog.totalAmount) : ''}</span></div>
            <div className="text-sm"><span className="text-muted-foreground">Already Paid:</span> <span className="font-semibold text-emerald-600">{showPayDialog ? formatCurrency(showPayDialog.paidAmount) : ''}</span></div>
            <div className="space-y-2"><Label>Payment Amount</Label><Input type="number" value={payAmount || ''} onChange={(e) => setPayAmount(parseFloat(e.target.value) || 0)} /></div>
            <Button onClick={handlePay} className="w-full">Record Payment</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
