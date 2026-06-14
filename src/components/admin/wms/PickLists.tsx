'use client';

import { ClipboardList, Plus, RefreshCw, UserCheck } from 'lucide-react';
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
import { PICK_STATUS_COLORS, PRIORITY_COLORS } from './types';
import type { PickList } from './types';

export function PickLists() {
  const [pickLists, setPickLists] = useState<PickList[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [showDialog, setShowDialog] = useState(false);

  const fetchPicks = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.set('status', statusFilter);
      params.set('limit', '100');
      const res = await fetch(`/api/wms/pick-lists?${params}`);
      const data = await res.json();
      setPickLists(data.pickLists || data.data || []);
    } catch { toast.error('Failed to fetch pick lists'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchPicks(); }, []);

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    try {
      const res = await fetch('/api/wms/pick-lists', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          warehouseId: form.get('warehouseId'),
          priority: form.get('priority') || 'normal',
          assignedTo: form.get('assignedTo') || undefined,
        }),
      });
      if (res.ok) { toast.success('Pick list created'); setShowDialog(false); fetchPicks(); }
      else toast.error('Failed to create pick list');
    } catch { toast.error('Failed to create pick list'); }
  };

  const handleStatusUpdate = async (id: string, status: string) => {
    try {
      const res = await fetch(`/api/wms/pick-lists?id=${id}`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (res.ok) { toast.success(`Pick list ${status}`); fetchPicks(); }
      else toast.error('Failed to update pick list');
    } catch { toast.error('Failed to update pick list'); }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex gap-2 flex-wrap">
          <select className="text-sm border rounded px-2 py-1 bg-background" value={statusFilter} onChange={e => { setStatusFilter(e.target.value); fetchPicks(); }}>
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <Button variant="outline" size="sm" onClick={fetchPicks}><RefreshCw className="mr-1 size-3.5" />Refresh</Button>
        </div>
        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogTrigger asChild><Button size="sm"><Plus className="mr-1 size-3.5" />New Pick List</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Create Pick List</DialogTitle></DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div><Label>Warehouse ID *</Label><Input name="warehouseId" required /></div>
              <div><Label>Priority</Label><Select name="priority"><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="low">Low</SelectItem><SelectItem value="normal">Normal</SelectItem><SelectItem value="high">High</SelectItem><SelectItem value="urgent">Urgent</SelectItem></SelectContent></Select></div>
              <div><Label>Assign To (User ID)</Label><Input name="assignedTo" placeholder="Optional" /></div>
              <Button type="submit" className="w-full"><ClipboardList className="mr-1 size-4" />Create Pick List</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total', value: pickLists.length, color: 'text-emerald-600' },
          { label: 'Pending', value: pickLists.filter(p => p.status === 'pending').length, color: 'text-amber-600' },
          { label: 'In Progress', value: pickLists.filter(p => p.status === 'in_progress').length, color: 'text-blue-600' },
          { label: 'Urgent', value: pickLists.filter(p => p.priority === 'urgent').length, color: 'text-red-600' },
        ].map(s => <Card key={s.label}><CardContent className="p-4"><p className={`text-2xl font-bold ${s.color}`}>{s.value}</p><p className="text-xs text-muted-foreground">{s.label}</p></CardContent></Card>)}
      </div>

      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-base">Pick Lists</CardTitle></CardHeader>
        <CardContent className="p-0">
          <ScrollArea className="max-h-96">
            {loading ? <div className="p-4 space-y-2">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
            : pickLists.length === 0 ? <div className="p-8 text-center text-muted-foreground"><ClipboardList className="mx-auto mb-2 size-8 opacity-50" /><p>No pick lists found</p></div>
            : (
              <Table>
                <TableHeader><TableRow><TableHead>ID</TableHead><TableHead>Priority</TableHead><TableHead>Items</TableHead><TableHead>Assigned</TableHead><TableHead>Status</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader>
                <TableBody>
                  {pickLists.map(p => (
                    <TableRow key={p.id}>
                      <TableCell className="font-mono text-xs">{p.id.substring(0, 8)}</TableCell>
                      <TableCell><Badge className={PRIORITY_COLORS[p.priority] || ''}>{p.priority}</Badge></TableCell>
                      <TableCell><Badge variant="secondary">{p.items?.length || 0}</Badge></TableCell>
                      <TableCell className="text-sm">{p.assignedTo ? <span className="flex items-center gap-1"><UserCheck className="size-3" />{p.assignedTo.substring(0, 8)}</span> : 'Unassigned'}</TableCell>
                      <TableCell><Badge className={PICK_STATUS_COLORS[p.status] || ''}>{p.status.replace('_', ' ')}</Badge></TableCell>
                      <TableCell>
                        {p.status === 'pending' && <Button variant="outline" size="sm" onClick={() => handleStatusUpdate(p.id, 'in_progress')}>Start</Button>}
                        {p.status === 'in_progress' && <Button variant="outline" size="sm" onClick={() => handleStatusUpdate(p.id, 'completed')}>Complete</Button>}
                      </TableCell>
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
