'use client';

import { Truck, Plus, Search, RefreshCw, Star } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { SUPPLIER_STATUS_COLORS } from './types';
import type { Supplier } from './types';

export function Suppliers() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showDialog, setShowDialog] = useState(false);

  const fetchSuppliers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.set('status', statusFilter);
      params.set('limit', '100');
      const res = await fetch(`/api/scm/suppliers?${params}`);
      const data = await res.json();
      setSuppliers(data.suppliers || data.data || []);
    } catch { toast.error('Failed to fetch suppliers'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchSuppliers(); }, []);

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    try {
      const res = await fetch('/api/scm/suppliers', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.get('name'), code: form.get('code') || undefined,
          contactName: form.get('contactName') || undefined, email: form.get('email') || undefined,
          phone: form.get('phone') || undefined, leadTimeDays: parseInt(form.get('leadTimeDays') as string) || 7,
          minimumOrder: parseFloat(form.get('minimumOrder') as string) || 0,
          paymentTerms: form.get('paymentTerms') || undefined,
        }),
      });
      if (res.ok) { toast.success('Supplier created'); setShowDialog(false); fetchSuppliers(); }
      else toast.error('Failed to create supplier');
    } catch { toast.error('Failed to create supplier'); }
  };

  const filtered = suppliers.filter(s => s.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex gap-2 flex-wrap">
          <div className="relative"><Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" /><Input placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 w-[180px]" /></div>
          <Select value={statusFilter} onValueChange={v => { setStatusFilter(v); fetchSuppliers(); }}>
            <SelectTrigger className="w-[130px]"><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent><SelectItem value="all">All</SelectItem><SelectItem value="active">Active</SelectItem><SelectItem value="inactive">Inactive</SelectItem><SelectItem value="blacklisted">Blacklisted</SelectItem></SelectContent>
          </Select>
          <Button variant="outline" size="sm" onClick={fetchSuppliers}><RefreshCw className="mr-1 size-3.5" />Refresh</Button>
        </div>
        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogTrigger asChild><Button size="sm"><Plus className="mr-1 size-3.5" />Add Supplier</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Add Supplier</DialogTitle></DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div><Label>Name *</Label><Input name="name" required /></div>
              <div><Label>Code</Label><Input name="code" placeholder="e.g. SUP-001" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Contact</Label><Input name="contactName" /></div>
                <div><Label>Email</Label><Input name="email" type="email" /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Phone</Label><Input name="phone" /></div>
                <div><Label>Lead Time (days)</Label><Input name="leadTimeDays" type="number" defaultValue="7" /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Min Order (BDT)</Label><Input name="minimumOrder" type="number" defaultValue="0" /></div>
                <div><Label>Payment Terms</Label><Input name="paymentTerms" placeholder="e.g. Net 30" /></div>
              </div>
              <Button type="submit" className="w-full"><Truck className="mr-1 size-4" />Create Supplier</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-base">Suppliers</CardTitle></CardHeader>
        <CardContent className="p-0">
          <ScrollArea className="max-h-96">
            {loading ? <div className="p-4 space-y-2">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
            : filtered.length === 0 ? <div className="p-8 text-center text-muted-foreground"><Truck className="mx-auto mb-2 size-8 opacity-50" /><p>No suppliers found</p></div>
            : (
              <Table>
                <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Contact</TableHead><TableHead>Lead Time</TableHead><TableHead>Rating</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
                <TableBody>
                  {filtered.map(s => (
                    <TableRow key={s.id}>
                      <TableCell><div><p className="font-medium">{s.name}</p>{s.code && <p className="text-xs text-muted-foreground">{s.code}</p>}</div></TableCell>
                      <TableCell className="text-sm">{s.contactName || s.email || '-'}</TableCell>
                      <TableCell className="text-sm">{s.leadTimeDays} days</TableCell>
                      <TableCell><div className="flex items-center gap-1"><Star className="size-3 text-amber-500" /><span className="text-sm">{s.rating.toFixed(1)}</span></div></TableCell>
                      <TableCell><Badge className={SUPPLIER_STATUS_COLORS[s.status] || ''}>{s.status}</Badge></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}
