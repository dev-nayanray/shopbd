'use client';

import { Search, Play, Square, Eye } from 'lucide-react';
import React, { useEffect, useState } from 'react';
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
import { formatDateTime, formatPrice } from '@/lib/utils-ecommerce';
import type { PosSession, PosTerminal } from './types';

const statusColors: Record<string, string> = {
  open: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300',
  closed: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
  suspended: 'bg-amber-100 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300',
};

export function SessionsTab() {
  const [sessions, setSessions] = useState<PosSession[]>([]);
  const [terminals, setTerminals] = useState<PosTerminal[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showOpenDialog, setShowOpenDialog] = useState(false);
  const [showCloseDialog, setShowCloseDialog] = useState(false);
  const [showDetail, setShowDetail] = useState(false);
  const [selectedSession, setSelectedSession] = useState<PosSession | null>(null);
  const [formData, setFormData] = useState<Record<string, string>>({});

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [sessRes, termRes] = await Promise.all([fetch('/api/pos/sessions'), fetch('/api/pos/terminals')]);
      if (sessRes.ok) { const d = await sessRes.json(); setSessions(d.data || []); }
      if (termRes.ok) { const d = await termRes.json(); setTerminals(d.data || []); }
    } catch { toast.error('Failed to fetch sessions'); } finally { setLoading(false); }
  };

  const handleOpenSession = async () => {
    try {
      const res = await fetch('/api/pos/sessions', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ terminalId: formData.terminalId, userId: 'admin', openingCash: parseFloat(formData.openingCash || '0') }) });
      const data = await res.json();
      if (data.success) { toast.success('Session opened'); setShowOpenDialog(false); setFormData({}); fetchData(); }
      else { toast.error(data.error || 'Failed to open session'); }
    } catch { toast.error('Failed to open session'); }
  };

  const handleCloseSession = async () => {
    if (!selectedSession) return;
    try {
      const res = await fetch('/api/pos/sessions', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sessionId: selectedSession.id, closingCash: parseFloat(formData.closingCash || '0') }) });
      const data = await res.json();
      if (data.success) { toast.success('Session closed'); setShowCloseDialog(false); setSelectedSession(null); setFormData({}); fetchData(); }
      else { toast.error(data.error || 'Failed to close session'); }
    } catch { toast.error('Failed to close session'); }
  };

  const filtered = sessions.filter(s => s.terminal?.name?.toLowerCase().includes(search.toLowerCase()));
  const openCount = sessions.filter(s => s.status === 'open').length;
  const totalSales = sessions.reduce((a, s) => a + s.totalSales, 0);

  if (loading) return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">{Array.from({ length: 3 }).map((_, i) => <Card key={i}><CardContent className="p-4"><Skeleton className="h-20 w-full" /></CardContent></Card>)}</div>
      <Card><CardContent className="p-0"><Skeleton className="h-64 w-full" /></CardContent></Card>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">Open Sessions</div><div className="text-2xl font-bold text-emerald-600">{openCount}</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">Closed</div><div className="text-2xl font-bold">{sessions.filter(s => s.status === 'closed').length}</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">Total Sales</div><div className="text-2xl font-bold">{formatPrice(totalSales)}</div></CardContent></Card>
      </div>

      <div className="flex items-center justify-between gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search sessions..." className="pl-9" />
        </div>
        <Button onClick={() => { setFormData({}); setShowOpenDialog(true); }}><Play className="size-4 mr-1" /> Open Session</Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Terminal</TableHead><TableHead className="hidden sm:table-cell">Cashier</TableHead><TableHead>Status</TableHead>
                <TableHead className="hidden md:table-cell">Opening</TableHead><TableHead className="hidden md:table-cell">Closing</TableHead>
                <TableHead className="hidden lg:table-cell">Sales</TableHead><TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No sessions found</TableCell></TableRow>
              ) : filtered.map(s => (
                <TableRow key={s.id}>
                  <TableCell className="font-medium">{s.terminal?.name || '—'}</TableCell>
                  <TableCell className="hidden sm:table-cell text-sm text-muted-foreground">{s.userId}</TableCell>
                  <TableCell><Badge className={`text-[10px] ${statusColors[s.status] || statusColors.closed}`}>{s.status === 'open' ? <Play className="size-3 mr-1" /> : <Square className="size-3 mr-1" />}{s.status}</Badge></TableCell>
                  <TableCell className="hidden md:table-cell text-sm">{formatPrice(s.openingCash)}</TableCell>
                  <TableCell className="hidden md:table-cell text-sm">{s.closingCash !== null ? formatPrice(s.closingCash) : '—'}</TableCell>
                  <TableCell className="hidden lg:table-cell text-sm font-medium">{formatPrice(s.totalSales)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="sm" onClick={() => { setSelectedSession(s); setShowDetail(true); }}><Eye className="size-4" /></Button>
                      {s.status === 'open' && <Button variant="ghost" size="sm" onClick={() => { setSelectedSession(s); setFormData({}); setShowCloseDialog(true); }}><Square className="size-4" /></Button>}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Open Session Dialog */}
      <Dialog open={showOpenDialog} onOpenChange={setShowOpenDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Open Session</DialogTitle><DialogDescription>Start a new POS session</DialogDescription></DialogHeader>
          <div className="space-y-4">
            <div><Label>Terminal</Label><Select value={formData.terminalId || ''} onValueChange={(v) => setFormData({ ...formData, terminalId: v })}>
              <SelectTrigger><SelectValue placeholder="Select terminal" /></SelectTrigger>
              <SelectContent>{terminals.filter(t => t.status === 'active').map(t => <SelectItem key={t.id} value={t.id}>{t.name} — {t.location || 'No location'}</SelectItem>)}</SelectContent>
            </Select></div>
            <div><Label>Opening Cash Balance (৳)</Label><Input type="number" value={formData.openingCash || ''} onChange={(e) => setFormData({ ...formData, openingCash: e.target.value })} placeholder="0" /></div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowOpenDialog(false)}>Cancel</Button>
              <Button onClick={handleOpenSession} disabled={!formData.terminalId}><Play className="size-4 mr-1" /> Open Session</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Close Session Dialog */}
      <Dialog open={showCloseDialog} onOpenChange={setShowCloseDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Close Session</DialogTitle><DialogDescription>Cash count verification</DialogDescription></DialogHeader>
          {selectedSession && (
            <div className="space-y-4">
              <div className="p-3 rounded-lg bg-muted">
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="text-muted-foreground">Terminal:</div><div className="font-medium">{selectedSession.terminal?.name}</div>
                  <div className="text-muted-foreground">Opening:</div><div className="font-medium">{formatPrice(selectedSession.openingCash)}</div>
                  <div className="text-muted-foreground">Sales:</div><div className="font-medium text-emerald-600">{formatPrice(selectedSession.totalSales)}</div>
                  <div className="text-muted-foreground">Refunds:</div><div className="font-medium text-red-600">{formatPrice(selectedSession.totalRefunds)}</div>
                </div>
              </div>
              <div><Label>Closing Cash Balance (৳)</Label>
                <Input type="number" value={formData.closingCash || ''} onChange={(e) => setFormData({ ...formData, closingCash: e.target.value })} placeholder="0" />
                <p className="text-xs text-muted-foreground mt-1">Expected: {formatPrice(selectedSession.openingCash + selectedSession.totalSales - selectedSession.totalRefunds)}</p>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowCloseDialog(false)}>Cancel</Button>
                <Button onClick={handleCloseSession} variant="destructive"><Square className="size-4 mr-1" /> Close Session</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Session Detail Dialog */}
      <Dialog open={showDetail} onOpenChange={setShowDetail}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Session Detail</DialogTitle></DialogHeader>
          {selectedSession && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="text-muted-foreground">Terminal:</div><div className="font-medium">{selectedSession.terminal?.name}</div>
                <div className="text-muted-foreground">Status:</div><div><Badge className={`text-[10px] ${statusColors[selectedSession.status]}`}>{selectedSession.status}</Badge></div>
                <div className="text-muted-foreground">Opened:</div><div>{formatDateTime(selectedSession.openedAt)}</div>
                <div className="text-muted-foreground">Closed:</div><div>{selectedSession.closedAt ? formatDateTime(selectedSession.closedAt) : '—'}</div>
                <div className="text-muted-foreground">Transactions:</div><div>{selectedSession._count?.transactions || 0}</div>
                <div className="text-muted-foreground">Total Sales:</div><div className="font-medium text-emerald-600">{formatPrice(selectedSession.totalSales)}</div>
                <div className="text-muted-foreground">Total Refunds:</div><div className="font-medium text-red-600">{formatPrice(selectedSession.totalRefunds)}</div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
