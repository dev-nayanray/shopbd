'use client';

import { Plus, Search, Edit } from 'lucide-react';
import React, { useEffect, useState, useCallback } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatCurrency } from './types';
import type { Asset } from './types';

const CATEGORIES = ['it_equipment', 'furniture', 'vehicle', 'machinery', 'other'];
const CATEGORY_LABELS: Record<string, string> = { it_equipment: 'IT Equipment', furniture: 'Furniture', vehicle: 'Vehicle', machinery: 'Machinery', other: 'Other' };

export function ErpAssets() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showDialog, setShowDialog] = useState(false);
  const [showSchedule, setShowSchedule] = useState<Asset | null>(null);
  const [editItem, setEditItem] = useState<Asset | null>(null);
  const [form, setForm] = useState({ name: '', category: 'it_equipment', purchaseDate: new Date().toISOString().split('T')[0], purchaseCost: 0, currentValue: 0, depreciationRate: 20, usefulLifeYears: 5, location: '', status: 'active' });

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch('/api/erp/assets');
      if (res.ok) {
        const json = await res.json();
        setAssets(json.assets || json.data || []);
      }
    } catch { toast.error('Failed to fetch assets'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const filtered = assets.filter((a) =>
    a.name.toLowerCase().includes(search.toLowerCase()) || a.category.toLowerCase().includes(search.toLowerCase())
  );

  const handleSave = async () => {
    try {
      const res = await fetch('/api/erp/assets', {
        method: editItem ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editItem ? { ...form, id: editItem.id } : form),
      });
      if (res.ok) {
        toast.success(editItem ? 'Asset updated' : 'Asset created');
        setShowDialog(false);
        setEditItem(null);
        fetchData();
      }
    } catch { toast.error('Failed to save asset'); }
  };

  const openEdit = (item: Asset) => {
    setEditItem(item);
    setForm({ name: item.name, category: item.category, purchaseDate: new Date(item.purchaseDate).toISOString().split('T')[0], purchaseCost: item.purchaseCost, currentValue: item.currentValue, depreciationRate: item.depreciationRate, usefulLifeYears: item.usefulLifeYears, location: item.location || '', status: item.status });
    setShowDialog(true);
  };

  const depreciationSchedule = (asset: Asset) => {
    const schedule = [];
    const annualDep = asset.purchaseCost * (asset.depreciationRate / 100);
    let bookValue = asset.purchaseCost;
    for (let year = 1; year <= asset.usefulLifeYears; year++) {
      const dep = Math.min(annualDep, bookValue);
      bookValue -= dep;
      schedule.push({ year, depreciation: dep, bookValue: Math.max(bookValue, 0) });
    }
    return schedule;
  };

  if (loading) return <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12" />)}</div>;

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="relative max-w-md flex-1">
          <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
          <Input placeholder="Search assets..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-9" />
        </div>
        <Button onClick={() => { setEditItem(null); setForm({ name: '', category: 'it_equipment', purchaseDate: new Date().toISOString().split('T')[0], purchaseCost: 0, currentValue: 0, depreciationRate: 20, usefulLifeYears: 5, location: '', status: 'active' }); setShowDialog(true); }} className="gap-1.5"><Plus className="size-4" /> Add Asset</Button>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Purchase Date</TableHead>
              <TableHead className="text-right">Value</TableHead>
              <TableHead className="text-right">Dep. Rate</TableHead>
              <TableHead className="text-right">Net Value</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((a) => (
              <TableRow key={a.id}>
                <TableCell className="font-medium">{a.name}</TableCell>
                <TableCell><Badge variant="outline">{CATEGORY_LABELS[a.category] || a.category}</Badge></TableCell>
                <TableCell className="text-sm">{new Date(a.purchaseDate).toLocaleDateString()}</TableCell>
                <TableCell className="text-right font-mono">{formatCurrency(a.purchaseCost)}</TableCell>
                <TableCell className="text-right text-sm">{a.depreciationRate}%</TableCell>
                <TableCell className="text-right font-mono">{formatCurrency(a.currentValue)}</TableCell>
                <TableCell><Badge variant="outline" className={a.status === 'active' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300' : 'bg-gray-50 text-gray-700'}>{a.status}</Badge></TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="icon" className="size-7" onClick={() => setShowSchedule(a)}><Edit className="size-3.5" /></Button>
                    <Button variant="ghost" size="icon" className="size-7" onClick={() => openEdit(a)}><Edit className="size-3.5" /></Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow><TableCell colSpan={8} className="text-center py-8 text-muted-foreground">No assets found</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </Card>

      {/* Depreciation Schedule */}
      <Dialog open={!!showSchedule} onOpenChange={() => setShowSchedule(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Depreciation Schedule</DialogTitle><DialogDescription>{showSchedule?.name}</DialogDescription></DialogHeader>
          {showSchedule && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div><span className="text-muted-foreground">Purchase Cost:</span> <span className="font-semibold">{formatCurrency(showSchedule.purchaseCost)}</span></div>
                <div><span className="text-muted-foreground">Rate:</span> <span className="font-semibold">{showSchedule.depreciationRate}%</span></div>
                <div><span className="text-muted-foreground">Life:</span> <span className="font-semibold">{showSchedule.usefulLifeYears} years</span></div>
              </div>
              <Separator />
              <Table>
                <TableHeader><TableRow><TableHead>Year</TableHead><TableHead className="text-right">Depreciation</TableHead><TableHead className="text-right">Book Value</TableHead></TableRow></TableHeader>
                <TableBody>
                  {depreciationSchedule(showSchedule).map((row) => (
                    <TableRow key={row.year}>
                      <TableCell>Year {row.year}</TableCell>
                      <TableCell className="text-right font-mono text-red-600">{formatCurrency(row.depreciation)}</TableCell>
                      <TableCell className="text-right font-mono">{formatCurrency(row.bookValue)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Create/Edit Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editItem ? 'Edit Asset' : 'New Asset'}</DialogTitle><DialogDescription>{editItem ? 'Update asset details' : 'Register a new asset'}</DialogDescription></DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Name</Label><Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Asset name" /></div>
              <div className="space-y-2"><Label>Category</Label><Select value={form.category} onValueChange={(v) => setForm((f) => ({ ...f, category: v }))}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{CATEGORIES.map((c) => <SelectItem key={c} value={c}>{CATEGORY_LABELS[c]}</SelectItem>)}</SelectContent></Select></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Purchase Date</Label><Input type="date" value={form.purchaseDate} onChange={(e) => setForm((f) => ({ ...f, purchaseDate: e.target.value }))} /></div>
              <div className="space-y-2"><Label>Purchase Cost</Label><Input type="number" value={form.purchaseCost || ''} onChange={(e) => setForm((f) => ({ ...f, purchaseCost: parseFloat(e.target.value) || 0, currentValue: parseFloat(e.target.value) || 0 }))} /></div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2"><Label>Dep. Rate (%)</Label><Input type="number" value={form.depreciationRate || ''} onChange={(e) => setForm((f) => ({ ...f, depreciationRate: parseFloat(e.target.value) || 0 }))} /></div>
              <div className="space-y-2"><Label>Useful Life (yrs)</Label><Input type="number" value={form.usefulLifeYears || ''} onChange={(e) => setForm((f) => ({ ...f, usefulLifeYears: parseInt(e.target.value) || 0 }))} /></div>
              <div className="space-y-2"><Label>Location</Label><Input value={form.location} onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))} placeholder="Office / Warehouse" /></div>
            </div>
            <Button onClick={handleSave} className="w-full" disabled={!form.name}>{editItem ? 'Update Asset' : 'Create Asset'}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
