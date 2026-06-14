'use client';

import { Monitor, Plus, Search, Wifi, WifiOff, MoreHorizontal, Edit, Trash2, Power } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatDateTime } from '@/lib/utils-ecommerce';
import type { PosTerminal } from './types';

const statusColors: Record<string, string> = {
  active: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300',
  inactive: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
  offline: 'bg-red-100 text-red-700 dark:bg-red-950/30 dark:text-red-300',
};
const deviceLabels: Record<string, string> = { web: 'Web Terminal', tablet: 'Tablet', mobile: 'Mobile' };

export function TerminalsTab() {
  const [terminals, setTerminals] = useState<PosTerminal[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showDialog, setShowDialog] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Record<string, string>>({});

  useEffect(() => { fetchTerminals(); }, []);

  const fetchTerminals = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/pos/terminals');
      const data = await res.json();
      setTerminals(data.data || []);
    } catch { toast.error('Failed to fetch terminals'); } finally { setLoading(false); }
  };

  const handleSave = async () => {
    try {
      const isEdit = !!editId;
      const url = '/api/pos/terminals';
      const method = isEdit ? 'PUT' : 'POST';
      const body: Record<string, unknown> = { name: formData.name, location: formData.location, deviceType: formData.deviceType || 'web' };
      if (isEdit) body.id = editId;
      const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      await res.json();
      toast.success(isEdit ? 'Terminal updated' : 'Terminal created');
      setShowDialog(false);
      setEditId(null);
      setFormData({});
      fetchTerminals();
    } catch { toast.error('Failed to save terminal'); }
  };

  const handleDelete = async (id: string) => {
    try {
      await fetch(`/api/pos/terminals?id=${id}`, { method: 'DELETE' });
      toast.success('Terminal deleted');
      fetchTerminals();
    } catch { toast.error('Failed to delete terminal'); }
  };

  const handleToggleStatus = async (terminal: PosTerminal) => {
    const newStatus = terminal.status === 'active' ? 'inactive' : 'active';
    try {
      await fetch('/api/pos/terminals', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: terminal.id, status: newStatus }) });
      toast.success(`Terminal ${newStatus}`);
      fetchTerminals();
    } catch { toast.error('Failed to update terminal'); }
  };

  const openEdit = (t: PosTerminal) => {
    setEditId(t.id);
    setFormData({ name: t.name, location: t.location || '', deviceType: t.deviceType });
    setShowDialog(true);
  };

  const filtered = terminals.filter(t => t.name.toLowerCase().includes(search.toLowerCase()) || (t.location || '').toLowerCase().includes(search.toLowerCase()));

  if (loading) return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">{Array.from({ length: 3 }).map((_, i) => <Card key={i}><CardContent className="p-4"><Skeleton className="h-20 w-full" /></CardContent></Card>)}</div>
      <Card><CardContent className="p-0"><Skeleton className="h-64 w-full" /></CardContent></Card>
    </div>
  );

  const active = terminals.filter(t => t.status === 'active').length;
  const idle = terminals.filter(t => t.status === 'inactive').length;
  const offline = terminals.filter(t => t.status === 'offline').length;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">Active</div><div className="text-2xl font-bold text-emerald-600">{active}</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">Idle</div><div className="text-2xl font-bold text-amber-600">{idle}</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">Offline</div><div className="text-2xl font-bold text-red-600">{offline}</div></CardContent></Card>
      </div>

      <div className="flex items-center justify-between gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search terminals..." className="pl-9" />
        </div>
        <Button onClick={() => { setFormData({}); setEditId(null); setShowDialog(true); }}><Plus className="size-4 mr-1" /> Add Terminal</Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead><TableHead>Location</TableHead><TableHead className="hidden sm:table-cell">Device</TableHead>
                <TableHead>Status</TableHead><TableHead className="hidden md:table-cell">Last Activity</TableHead><TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No terminals found</TableCell></TableRow>
              ) : filtered.map(t => (
                <TableRow key={t.id}>
                  <TableCell><div className="flex items-center gap-2"><Monitor className="size-4 text-emerald-600 shrink-0" /><span className="font-medium">{t.name}</span></div></TableCell>
                  <TableCell className="text-sm text-muted-foreground">{t.location || '—'}</TableCell>
                  <TableCell className="hidden sm:table-cell"><Badge variant="outline" className="text-[10px]">{deviceLabels[t.deviceType] || t.deviceType}</Badge></TableCell>
                  <TableCell>
                    <Badge className={`text-[10px] ${statusColors[t.status] || statusColors.inactive}`}>
                      {t.status === 'active' ? <Wifi className="size-3 mr-1" /> : <WifiOff className="size-3 mr-1" />}{t.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="hidden md:table-cell text-sm text-muted-foreground">{t.lastSyncAt ? formatDateTime(t.lastSyncAt) : '—'}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="sm" onClick={() => handleToggleStatus(t)} title="Toggle status"><Power className="size-4" /></Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild><Button variant="ghost" size="sm"><MoreHorizontal className="size-4" /></Button></DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => openEdit(t)}><Edit className="size-4 mr-2" /> Edit</DropdownMenuItem>
                          <DropdownMenuItem className="text-red-600" onClick={() => handleDelete(t.id)}><Trash2 className="size-4 mr-2" /> Delete</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editId ? 'Edit Terminal' : 'Add Terminal'}</DialogTitle>
            <DialogDescription>{editId ? 'Update terminal details' : 'Register a new POS terminal'}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div><Label>Terminal Name</Label><Input value={formData.name || ''} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="Main Counter" /></div>
            <div><Label>Location</Label><Input value={formData.location || ''} onChange={(e) => setFormData({ ...formData, location: e.target.value })} placeholder="Store Front, Dhaka" /></div>
            <div><Label>Device Type</Label>
              <Select value={formData.deviceType || 'web'} onValueChange={(v) => setFormData({ ...formData, deviceType: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="web">Web Terminal</SelectItem><SelectItem value="tablet">Tablet</SelectItem><SelectItem value="mobile">Mobile</SelectItem></SelectContent>
              </Select>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowDialog(false)}>Cancel</Button>
              <Button onClick={handleSave} disabled={!formData.name}>{editId ? 'Update' : 'Add Terminal'}</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
