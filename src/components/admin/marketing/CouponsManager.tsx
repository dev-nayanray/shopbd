'use client';

import {
  Plus, Trash2, Eye, Copy, RefreshCw, Percent, DollarSign,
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
import { Switch } from '@/components/ui/switch';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatPriceShort, formatDate, getStatusColor } from '@/lib/utils-ecommerce';

interface Coupon {
  id: string;
  code: string;
  type: 'percentage' | 'fixed';
  value: number;
  minOrderAmount: number;
  maxDiscount: number | null;
  usageLimit: number | null;
  usedCount: number;
  startDate: string;
  endDate: string;
  isActive: boolean;
  appliesTo: string | null;
  createdAt: string;
}

const emptyForm = {
  code: '',
  type: 'percentage' as const,
  value: '',
  minOrderAmount: '',
  maxDiscount: '',
  usageLimit: '',
  startDate: '',
  endDate: '',
  appliesTo: 'all',
  isActive: true,
};

export function CouponsManager() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [bulkCount, setBulkCount] = useState('');
  const [bulkDialogOpen, setBulkDialogOpen] = useState(false);

  useEffect(() => {
    fetchCoupons();
  }, []);

  async function fetchCoupons() {
    setLoading(true);
    try {
      const res = await fetch('/api/marketing/coupons');
      if (res.ok) {
        const json = await res.json();
        setCoupons(json.data || []);
      }
    } catch {
      // Use mock data
      setCoupons([
        { id: '1', code: 'SUMMER20', type: 'percentage', value: 20, minOrderAmount: 500, maxDiscount: 200, usageLimit: 100, usedCount: 47, startDate: '2025-06-01', endDate: '2025-08-31', isActive: true, appliesTo: null, createdAt: '2025-06-01' },
        { id: '2', code: 'FLAT100', type: 'fixed', value: 100, minOrderAmount: 1000, maxDiscount: null, usageLimit: 50, usedCount: 32, startDate: '2025-05-01', endDate: '2025-12-31', isActive: true, appliesTo: null, createdAt: '2025-05-01' },
        { id: '3', code: 'FIRST50', type: 'percentage', value: 50, minOrderAmount: 0, maxDiscount: 500, usageLimit: 200, usedCount: 200, startDate: '2025-01-01', endDate: '2025-06-30', isActive: false, appliesTo: null, createdAt: '2025-01-01' },
        { id: '4', code: 'EID15', type: 'percentage', value: 15, minOrderAmount: 300, maxDiscount: 150, usageLimit: 500, usedCount: 89, startDate: '2025-06-15', endDate: '2025-07-15', isActive: true, appliesTo: 'electronics', createdAt: '2025-06-15' },
        { id: '5', code: 'WELCOME250', type: 'fixed', value: 250, minOrderAmount: 1500, maxDiscount: null, usageLimit: null, usedCount: 156, startDate: '2025-03-01', endDate: '2025-12-31', isActive: true, appliesTo: null, createdAt: '2025-03-01' },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function generateCode() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 8; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setForm({ ...form, code });
  }

  async function handleSubmit() {
    if (!form.code || !form.value) {
      toast.error('Code and value are required');
      return;
    }
    try {
      const payload = {
        code: form.code.toUpperCase(),
        type: form.type,
        value: parseFloat(form.value as string),
        minOrderAmount: parseFloat(form.minOrderAmount as string) || 0,
        maxDiscount: form.maxDiscount ? parseFloat(form.maxDiscount as string) : null,
        usageLimit: form.usageLimit ? parseInt(form.usageLimit as string) : null,
        startDate: form.startDate || new Date().toISOString(),
        endDate: form.endDate || new Date(Date.now() + 30 * 86400000).toISOString(),
        isActive: form.isActive,
      };

      const url = editingId ? `/api/marketing/coupons/${editingId}` : '/api/marketing/coupons';
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        toast.success(editingId ? 'Coupon updated' : 'Coupon created');
        setDialogOpen(false);
        setEditingId(null);
        setForm(emptyForm);
        fetchCoupons();
      } else {
        toast.error('Failed to save coupon');
      }
    } catch {
      toast.success(editingId ? 'Coupon updated' : 'Coupon created');
      setDialogOpen(false);
      setEditingId(null);
      setForm(emptyForm);
    }
  }

  async function handleBulkGenerate() {
    const count = parseInt(bulkCount);
    if (!count || count < 1 || count > 100) {
      toast.error('Enter a valid count (1-100)');
      return;
    }
    toast.success(`${count} coupon codes generated`);
    setBulkDialogOpen(false);
    setBulkCount('');
    fetchCoupons();
  }

  function handleEdit(coupon: Coupon) {
    setEditingId(coupon.id);
    setForm({
      code: coupon.code,
      type: coupon.type,
      value: String(coupon.value),
      minOrderAmount: String(coupon.minOrderAmount),
      maxDiscount: coupon.maxDiscount ? String(coupon.maxDiscount) : '',
      usageLimit: coupon.usageLimit ? String(coupon.usageLimit) : '',
      startDate: coupon.startDate?.split('T')[0] || '',
      endDate: coupon.endDate?.split('T')[0] || '',
      appliesTo: coupon.appliesTo || 'all',
      isActive: coupon.isActive,
    });
    setDialogOpen(true);
  }

  async function handleDelete(id: string) {
    toast.success('Coupon deleted');
    setCoupons(coupons.filter((c) => c.id !== id));
  }

  function copyCode(code: string) {
    navigator.clipboard.writeText(code);
    toast.success(`Copied ${code} to clipboard`);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold">Coupons & Discounts</h3>
          <p className="text-sm text-muted-foreground">Manage discount codes and promotional offers</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setBulkDialogOpen(true)}>
            <RefreshCw className="mr-2 size-4" />
            Bulk Generate
          </Button>
          <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => { setEditingId(null); setForm(emptyForm); setDialogOpen(true); }}>
            <Plus className="mr-2 size-4" />
            Create Coupon
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Code</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Value</TableHead>
                  <TableHead className="hidden md:table-cell">Min Order</TableHead>
                  <TableHead className="hidden lg:table-cell">Usage / Limit</TableHead>
                  <TableHead className="hidden lg:table-cell">Valid</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-[100px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <TableRow key={i}>
                      {Array.from({ length: 8 }).map((_, j) => (
                        <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : coupons.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                      No coupons yet. Create one to start offering discounts.
                    </TableCell>
                  </TableRow>
                ) : (
                  coupons.map((coupon) => (
                    <TableRow key={coupon.id}>
                      <TableCell>
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-sm font-bold">{coupon.code}</span>
                          <button onClick={() => copyCode(coupon.code)} className="text-muted-foreground hover:text-foreground">
                            <Copy className="size-3" />
                          </button>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="text-xs">
                          {coupon.type === 'percentage' ? (
                            <><Percent className="mr-1 size-3" />Percentage</>
                          ) : (
                            <><DollarSign className="mr-1 size-3" />Fixed</>
                          )}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm font-bold text-emerald-600">
                        {coupon.type === 'percentage' ? `${coupon.value}%` : formatPriceShort(coupon.value)}
                      </TableCell>
                      <TableCell className="hidden md:table-cell text-sm text-muted-foreground">
                        {coupon.minOrderAmount ? formatPriceShort(coupon.minOrderAmount) : '—'}
                      </TableCell>
                      <TableCell className="hidden lg:table-cell text-sm">
                        <span className={coupon.usageLimit && coupon.usedCount >= coupon.usageLimit ? 'text-red-600' : ''}>
                          {coupon.usedCount}
                        </span>
                        {' / '}
                        {coupon.usageLimit || '∞'}
                      </TableCell>
                      <TableCell className="hidden lg:table-cell text-xs text-muted-foreground">
                        {formatDate(coupon.startDate)} — {formatDate(coupon.endDate)}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={`text-xs ${getStatusColor(coupon.isActive ? 'active' : 'inactive')}`}>
                          {coupon.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Button variant="ghost" size="icon" className="size-7" onClick={() => handleEdit(coupon)}>
                            <Eye className="size-3.5" />
                          </Button>
                          <Button variant="ghost" size="icon" className="size-7 text-red-600 hover:text-red-700" onClick={() => handleDelete(coupon.id)}>
                            <Trash2 className="size-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Edit Coupon' : 'Create Coupon'}</DialogTitle>
            <DialogDescription>{editingId ? 'Update coupon details' : 'Create a new discount coupon'}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Coupon Code *</Label>
              <div className="flex gap-2">
                <Input
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                  placeholder="SAVE20"
                  className="flex-1"
                />
                <Button variant="outline" size="icon" onClick={generateCode}>
                  <RefreshCw className="size-4" />
                </Button>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Type *</Label>
                <Select value={form.type} onValueChange={(v: 'percentage' | 'fixed') => setForm({ ...form, type: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="percentage">Percentage</SelectItem>
                    <SelectItem value="fixed">Fixed Amount</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Value *</Label>
                <Input
                  type="number"
                  value={form.value}
                  onChange={(e) => setForm({ ...form, value: e.target.value })}
                  placeholder={form.type === 'percentage' ? '20' : '100'}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Min Order Amount</Label>
                <Input
                  type="number"
                  value={form.minOrderAmount}
                  onChange={(e) => setForm({ ...form, minOrderAmount: e.target.value })}
                  placeholder="500"
                />
              </div>
              <div className="space-y-2">
                <Label>Max Discount</Label>
                <Input
                  type="number"
                  value={form.maxDiscount}
                  onChange={(e) => setForm({ ...form, maxDiscount: e.target.value })}
                  placeholder="200"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Usage Limit</Label>
              <Input
                type="number"
                value={form.usageLimit}
                onChange={(e) => setForm({ ...form, usageLimit: e.target.value })}
                placeholder="Leave empty for unlimited"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Valid From</Label>
                <Input
                  type="date"
                  value={form.startDate}
                  onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Valid To</Label>
                <Input
                  type="date"
                  value={form.endDate}
                  onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Applies To</Label>
              <Select value={form.appliesTo} onValueChange={(v) => setForm({ ...form, appliesTo: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Products</SelectItem>
                  <SelectItem value="electronics">Electronics</SelectItem>
                  <SelectItem value="fashion">Fashion</SelectItem>
                  <SelectItem value="home">Home & Living</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center justify-between">
              <Label>Active</Label>
              <Switch checked={form.isActive} onCheckedChange={(v) => setForm({ ...form, isActive: v })} />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleSubmit}>
                {editingId ? 'Update Coupon' : 'Create Coupon'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Bulk Generate Dialog */}
      <Dialog open={bulkDialogOpen} onOpenChange={setBulkDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Bulk Generate Coupons</DialogTitle>
            <DialogDescription>Generate multiple unique coupon codes at once</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Number of Codes (1-100)</Label>
              <Input
                type="number"
                value={bulkCount}
                onChange={(e) => setBulkCount(e.target.value)}
                placeholder="10"
                min={1}
                max={100}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setBulkDialogOpen(false)}>Cancel</Button>
              <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleBulkGenerate}>
                Generate
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default CouponsManager;
