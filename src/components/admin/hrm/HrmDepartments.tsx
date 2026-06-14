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
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatCurrency } from './types';
import type { Department } from './types';

export function HrmDepartments() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showDialog, setShowDialog] = useState(false);
  const [editItem, setEditItem] = useState<Department | null>(null);
  const [form, setForm] = useState({ name: '', code: '', headId: '', budget: 0 });

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch('/api/hrm/departments');
      if (res.ok) {
        const json = await res.json();
        setDepartments(json.departments || json.data || []);
      }
    } catch { toast.error('Failed to fetch departments'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const filtered = departments.filter((d) => d.name.toLowerCase().includes(search.toLowerCase()));

  const handleSave = async () => {
    try {
      const res = await fetch('/api/hrm/departments', {
        method: editItem ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editItem ? { ...form, id: editItem.id } : form),
      });
      if (res.ok) {
        toast.success(editItem ? 'Department updated' : 'Department created');
        setShowDialog(false);
        setEditItem(null);
        fetchData();
      }
    } catch { toast.error('Failed to save department'); }
  };

  if (loading) return <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12" />)}</div>;

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="relative max-w-md flex-1">
          <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
          <Input placeholder="Search departments..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-9" />
        </div>
        <Button onClick={() => { setEditItem(null); setForm({ name: '', code: '', headId: '', budget: 0 }); setShowDialog(true); }} className="gap-1.5"><Plus className="size-4" /> Add Department</Button>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Code</TableHead>
              <TableHead>Head</TableHead>
              <TableHead className="text-center">Employees</TableHead>
              <TableHead className="text-right">Budget</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((d) => (
              <TableRow key={d.id}>
                <TableCell className="font-medium">{d.name}</TableCell>
                <TableCell className="font-mono text-sm">{d.code || '—'}</TableCell>
                <TableCell className="text-sm">{d.headId || '—'}</TableCell>
                <TableCell className="text-center"><Badge variant="outline">{d._count?.employees ?? 0}</Badge></TableCell>
                <TableCell className="text-right font-mono">{formatCurrency(d.budget)}</TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="icon" className="size-7" onClick={() => { setEditItem(d); setForm({ name: d.name, code: d.code || '', headId: d.headId || '', budget: d.budget }); setShowDialog(true); }}><Edit className="size-3.5" /></Button>
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No departments found</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </Card>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editItem ? 'Edit Department' : 'New Department'}</DialogTitle><DialogDescription>{editItem ? 'Update department details' : 'Create a new department'}</DialogDescription></DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Name</Label><Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Department name" /></div>
              <div className="space-y-2"><Label>Code</Label><Input value={form.code} onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))} placeholder="e.g., ENG" /></div>
            </div>
            <div className="space-y-2"><Label>Head ID</Label><Input value={form.headId} onChange={(e) => setForm((f) => ({ ...f, headId: e.target.value }))} placeholder="Employee reference" /></div>
            <div className="space-y-2"><Label>Budget</Label><Input type="number" value={form.budget || ''} onChange={(e) => setForm((f) => ({ ...f, budget: parseFloat(e.target.value) || 0 }))} /></div>
            <Button onClick={handleSave} className="w-full" disabled={!form.name}>{editItem ? 'Update' : 'Create'}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
