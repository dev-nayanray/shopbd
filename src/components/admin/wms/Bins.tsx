'use client';

import { Plus, Search, RefreshCw, MapPin } from 'lucide-react';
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
import { ZONE_COLORS } from './types';
import type { BinLocation } from './types';

export function Bins() {
  const [bins, setBins] = useState<BinLocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [zoneFilter, setZoneFilter] = useState('all');
  const [showDialog, setShowDialog] = useState(false);

  const fetchBins = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (zoneFilter !== 'all') params.set('zone', zoneFilter);
      params.set('limit', '100');
      const res = await fetch(`/api/wms/bin-locations?${params}`);
      const data = await res.json();
      setBins(data.bins || data.data || []);
    } catch { toast.error('Failed to fetch bins'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchBins(); }, []);

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    try {
      const res = await fetch('/api/wms/bin-locations', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          warehouseId: form.get('warehouseId'), code: form.get('code'),
          zone: form.get('zone') || undefined, aisle: form.get('aisle') || undefined,
          rack: form.get('rack') || undefined, shelf: form.get('shelf') || undefined,
          capacity: parseInt(form.get('capacity') as string) || 0,
        }),
      });
      if (res.ok) { toast.success('Bin created'); setShowDialog(false); fetchBins(); }
      else toast.error('Failed to create bin');
    } catch { toast.error('Failed to create bin'); }
  };

  const filtered = bins.filter(b => b.code.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex gap-2 flex-wrap">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
            <Input placeholder="Search bins..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 w-[180px]" />
          </div>
          <Select value={zoneFilter} onValueChange={v => { setZoneFilter(v); fetchBins(); }}>
            <SelectTrigger className="w-[140px]"><SelectValue placeholder="Zone" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Zones</SelectItem>
              <SelectItem value="receiving">Receiving</SelectItem>
              <SelectItem value="storage">Storage</SelectItem>
              <SelectItem value="packing">Packing</SelectItem>
              <SelectItem value="shipping">Shipping</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" onClick={fetchBins}><RefreshCw className="mr-1 size-3.5" />Refresh</Button>
        </div>
        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogTrigger asChild><Button size="sm"><Plus className="mr-1 size-3.5" />Add Bin</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Create Bin Location</DialogTitle></DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div><Label>Warehouse ID *</Label><Input name="warehouseId" required /></div>
              <div><Label>Code *</Label><Input name="code" placeholder="e.g. A-01-01" required /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Zone</Label><Select name="zone"><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger><SelectContent><SelectItem value="receiving">Receiving</SelectItem><SelectItem value="storage">Storage</SelectItem><SelectItem value="packing">Packing</SelectItem><SelectItem value="shipping">Shipping</SelectItem></SelectContent></Select></div>
                <div><Label>Capacity</Label><Input name="capacity" type="number" min="0" defaultValue="100" /></div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div><Label>Aisle</Label><Input name="aisle" placeholder="A" /></div>
                <div><Label>Rack</Label><Input name="rack" placeholder="01" /></div>
                <div><Label>Shelf</Label><Input name="shelf" placeholder="01" /></div>
              </div>
              <Button type="submit" className="w-full"><MapPin className="mr-1 size-4" />Create Bin</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Bins', value: bins.length, color: 'text-emerald-600' },
          { label: 'Active', value: bins.filter(b => b.isActive).length, color: 'text-blue-600' },
          { label: 'Utilization', value: `${bins.length ? Math.round(bins.reduce((s, b) => s + (b.capacity > 0 ? (b.currentQty / b.capacity) * 100 : 0), 0) / bins.length) : 0}%`, color: 'text-amber-600' },
          { label: 'Total Items', value: bins.reduce((s, b) => s + b.currentQty, 0), color: 'text-purple-600' },
        ].map(s => (
          <Card key={s.label}><CardContent className="p-4"><p className={`text-2xl font-bold ${s.color}`}>{s.value}</p><p className="text-xs text-muted-foreground">{s.label}</p></CardContent></Card>
        ))}
      </div>

      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-base">Bin Locations</CardTitle></CardHeader>
        <CardContent className="p-0">
          <ScrollArea className="max-h-96">
            {loading ? <div className="p-4 space-y-2">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
            : filtered.length === 0 ? <div className="p-8 text-center text-muted-foreground"><MapPin className="mx-auto mb-2 size-8 opacity-50" /><p>No bins found</p></div>
            : (
              <Table>
                <TableHeader><TableRow><TableHead>Code</TableHead><TableHead>Zone</TableHead><TableHead>Location</TableHead><TableHead>Capacity</TableHead><TableHead>Qty</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
                <TableBody>
                  {filtered.map(b => {
                    const pct = b.capacity > 0 ? Math.round((b.currentQty / b.capacity) * 100) : 0;
                    return (
                      <TableRow key={b.id}>
                        <TableCell className="font-mono text-sm font-medium">{b.code}</TableCell>
                        <TableCell><Badge variant="secondary" className={ZONE_COLORS[b.zone || ''] || ''}>{b.zone || '-'}</Badge></TableCell>
                        <TableCell className="text-sm">{[b.aisle, b.rack, b.shelf].filter(Boolean).join('-') || '-'}</TableCell>
                        <TableCell className="text-sm">{b.capacity}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2"><span className="text-sm">{b.currentQty}</span><div className="w-16 bg-muted rounded-full h-1.5"><div className={`h-1.5 rounded-full ${pct > 90 ? 'bg-red-500' : pct > 70 ? 'bg-amber-500' : 'bg-emerald-500'}`} style={{ width: `${Math.min(pct, 100)}%` }} /></div></div>
                        </TableCell>
                        <TableCell><Badge variant={b.isActive ? 'default' : 'secondary'}>{b.isActive ? 'Active' : 'Inactive'}</Badge></TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}
