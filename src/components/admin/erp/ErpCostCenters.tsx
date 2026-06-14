'use client';

import { Plus, Search, Edit } from 'lucide-react';
import React, { useEffect, useState, useCallback } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatCurrency } from './types';
import type { CostCenter } from './types';

export function ErpCostCenters() {
  const [centers, setCenters] = useState<CostCenter[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showDialog, setShowDialog] = useState(false);
  const [editItem, setEditItem] = useState<CostCenter | null>(null);
  const [form, setForm] = useState({ code: '', name: '', type: 'department', budget: 0 });

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch('/api/erp/cost-centers');
      if (res.ok) {
        const json = await res.json();
        setCenters(json.centers || json.data || []);
      }
    } catch { toast.error('Failed to fetch cost centers'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const filtered = centers.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) || c.code.toLowerCase().includes(search.toLowerCase())
  );

  const handleSave = async () => {
    try {
      const res = await fetch('/api/erp/cost-centers', {
        method: editItem ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editItem ? { ...form, id: editItem.id } : form),
      });
      if (res.ok) {
        toast.success(editItem ? 'Cost center updated' : 'Cost center created');
        setShowDialog(false);
        setEditItem(null);
        setForm({ code: '', name: '', type: 'department', budget: 0 });
        fetchData();
      }
    } catch { toast.error('Failed to save cost center'); }
  };

  const openEdit = (item: CostCenter) => {
    setEditItem(item);
    setForm({ code: item.code, name: item.name, type: item.type, budget: item.budget });
    setShowDialog(true);
  };

  if (loading) return <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12" />)}</div>;

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="relative max-w-md flex-1">
          <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
          <Input placeholder="Search cost centers..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-9" />
        </div>
        <Button onClick={() => { setEditItem(null); setForm({ code: '', name: '', type: 'department', budget: 0 }); setShowDialog(true); }} className="gap-1.5"><Plus className="size-4" /> Add Center</Button>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Code</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Type</TableHead>
              <TableHead className="text-right">Budget</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((c) => (
              <TableRow key={c.id}>
                <TableCell className="font-mono text-sm">{c.code}</TableCell>
                <TableCell className="font-medium">{c.name}</TableCell>
                <TableCell><Badge variant="outline">{c.type}</Badge></TableCell>
                <TableCell className="text-right font-mono">{formatCurrency(c.budget)}</TableCell>
                <TableCell><Badge variant="outline" className={c.isActive ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300' : 'bg-gray-50 text-gray-700'}>{c.isActive ? 'Active' : 'Inactive'}</Badge></TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="icon" className="size-7" onClick={() => openEdit(c)}><Edit className="size-3.5" /></Button>
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No cost centers found</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </Card>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editItem ? 'Edit Cost Center' : 'New Cost Center'}</DialogTitle><DialogDescription>{editItem ? 'Update cost center details' : 'Create a new cost center'}</DialogDescription></DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Code</Label><Input value={form.code} onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))} placeholder="e.g., CC-001" /></div>
              <div className="space-y-2"><Label>Type</Label><Select value={form.type} onValueChange={(v) => setForm((f) => ({ ...f, type: v }))}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="department">Department</SelectItem><SelectItem value="project">Project</SelectItem><SelectItem value="location">Location</SelectItem></SelectContent></Select></div>
            </div>
            <div className="space-y-2"><Label>Name</Label><Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Cost center name" /></div>
            <div className="space-y-2"><Label>Budget</Label><Input type="number" value={form.budget || ''} onChange={(e) => setForm((f) => ({ ...f, budget: parseFloat(e.target.value) || 0 }))} /></div>
            <Button onClick={handleSave} className="w-full" disabled={!form.code || !form.name}>{editItem ? 'Update' : 'Create'}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
