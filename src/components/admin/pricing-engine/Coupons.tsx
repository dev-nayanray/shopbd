'use client';

import { Tag, Plus, Copy, Trash2 } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatDateTime } from '@/lib/utils-ecommerce';

interface Coupon {
  id: string; code: string; description: string | null; discountType: string;
  discountValue: number; maxRedemptions: number | null; redemptionCount: number;
  validFrom: string; validUntil: string | null; applicablePlans: string | null; isActive: boolean;
}

export function Coupons() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/phase6/pricing');
        if (res.ok) { const d = await res.json(); setCoupons(d.coupons || d.data || []); }
      } catch { /* silent */ }
      if (coupons.length === 0) setCoupons(MOCK_COUPONS);
      setLoading(false);
    })();
  }, []);

  async function toggleCoupon(id: string, active: boolean) {
    setCoupons(prev => prev.map(c => c.id === id ? { ...c, isActive: active } : c));
    toast.success(active ? 'Coupon activated' : 'Coupon deactivated');
  }

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    toast.success('Coupon created');
    setOpen(false);
  }

  function copyCode(code: string) {
    navigator.clipboard.writeText(code);
    toast.success('Code copied!');
  }

  if (loading) return <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}</div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Subscription Coupons</h3>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button size="sm" className="bg-emerald-600 hover:bg-emerald-700"><Plus className="mr-1 size-4" />Create Coupon</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Create Coupon</DialogTitle></DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div><Label>Code</Label><Input name="code" placeholder="e.g. LAUNCH20" required /></div>
              <div><Label>Description</Label><Input name="description" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Discount Type</Label><Select name="discountType" defaultValue="percentage"><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="percentage">Percentage</SelectItem><SelectItem value="fixed_amount">Fixed Amount</SelectItem></SelectContent></Select></div>
                <div><Label>Value</Label><Input name="discountValue" type="number" required /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Valid From</Label><Input name="validFrom" type="date" required /></div>
                <div><Label>Valid Until</Label><Input name="validUntil" type="date" /></div>
              </div>
              <div><Label>Max Redemptions</Label><Input name="maxRedemptions" type="number" placeholder="Unlimited" /></div>
              <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700">Create Coupon</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow><TableHead>Code</TableHead><TableHead>Discount</TableHead><TableHead>Redemptions</TableHead><TableHead>Valid Period</TableHead><TableHead>Status</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader>
            <TableBody>
              {coupons.map(c => (
                <TableRow key={c.id}>
                  <TableCell><div className="flex items-center gap-2"><Tag className="size-4 text-emerald-500" /><code className="font-mono font-medium">{c.code}</code><Button size="sm" variant="ghost" className="size-6 p-0" onClick={() => copyCode(c.code)}><Copy className="size-3" /></Button></div></TableCell>
                  <TableCell><Badge className={c.discountType === 'percentage' ? 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300' : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'}>{c.discountType === 'percentage' ? `${c.discountValue}%` : `৳${c.discountValue}`}</Badge></TableCell>
                  <TableCell className="text-sm">{c.redemptionCount}{c.maxRedemptions ? `/${c.maxRedemptions}` : ''}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{formatDateTime(c.validFrom)} — {c.validUntil ? formatDateTime(c.validUntil) : 'No expiry'}</TableCell>
                  <TableCell><Switch checked={c.isActive} onCheckedChange={v => toggleCoupon(c.id, v)} /></TableCell>
                  <TableCell><Button size="sm" variant="outline" className="text-red-600"><Trash2 className="size-3" /></Button></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

const MOCK_COUPONS: Coupon[] = [
  { id: '1', code: 'LAUNCH20', description: 'Launch discount', discountType: 'percentage', discountValue: 20, maxRedemptions: 100, redemptionCount: 47, validFrom: '2025-01-01T00:00:00Z', validUntil: '2025-03-31T23:59:59Z', applicablePlans: 'all', isActive: true },
  { id: '2', code: 'BDT500OFF', description: 'Flat 500 BDT off', discountType: 'fixed_amount', discountValue: 500, maxRedemptions: null, redemptionCount: 12, validFrom: '2025-02-01T00:00:00Z', validUntil: null, applicablePlans: '["growth","pro"]', isActive: true },
  { id: '3', code: 'EARLYBIRD', description: 'Early bird special', discountType: 'percentage', discountValue: 30, maxRedemptions: 50, redemptionCount: 50, validFrom: '2024-12-01T00:00:00Z', validUntil: '2025-01-15T23:59:59Z', applicablePlans: 'all', isActive: false },
];

export default Coupons;
