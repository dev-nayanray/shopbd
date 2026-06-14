'use client';

import { Plus, Search, CheckCircle2, RefreshCw, Eye } from 'lucide-react';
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
import { Textarea } from '@/components/ui/textarea';
import { JOURNAL_STATUS_COLORS, formatCurrency } from './types';
import type { JournalEntry, JournalLine, ChartOfAccount } from './types';

export function ErpJournalEntries() {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [accounts, setAccounts] = useState<ChartOfAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showDialog, setShowDialog] = useState(false);
  const [showDetail, setShowDetail] = useState<JournalEntry | null>(null);
  const [form, setForm] = useState({ description: '', reference: '', date: new Date().toISOString().split('T')[0] });
  const [lines, setLines] = useState<Array<{ accountId: string; debit: number; credit: number; description: string }>>([
    { accountId: '', debit: 0, credit: 0, description: '' },
    { accountId: '', debit: 0, credit: 0, description: '' },
  ]);

  const fetchData = useCallback(async () => {
    try {
      const [entriesRes, accountsRes] = await Promise.all([
        fetch('/api/erp/journal-entries'),
        fetch('/api/erp/accounts'),
      ]);
      if (entriesRes.ok) {
        const json = await entriesRes.json();
        setEntries(json.entries || json.data || []);
      }
      if (accountsRes.ok) {
        const json = await accountsRes.json();
        setAccounts(json.accounts || []);
      }
    } catch { toast.error('Failed to fetch journal entries'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const filtered = entries.filter((e) =>
    e.entryNumber.toLowerCase().includes(search.toLowerCase()) ||
    e.description.toLowerCase().includes(search.toLowerCase())
  );

  const addLine = () => setLines((l) => [...l, { accountId: '', debit: 0, credit: 0, description: '' }]);
  const removeLine = (index: number) => setLines((l) => l.filter((_, i) => i !== index));
  const updateLine = (index: number, field: string, value: string | number) => {
    setLines((l) => l.map((line, i) => i === index ? { ...line, [field]: value } : line));
  };

  const totalDebit = lines.reduce((s, l) => s + l.debit, 0);
  const totalCredit = lines.reduce((s, l) => s + l.credit, 0);

  const handleCreate = async () => {
    if (Math.abs(totalDebit - totalCredit) > 0.01) {
      toast.error('Debits must equal credits');
      return;
    }
    try {
      const res = await fetch('/api/erp/journal-entries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, date: new Date(form.date).toISOString(), lines }),
      });
      if (res.ok) {
        toast.success('Journal entry created');
        setShowDialog(false);
        setForm({ description: '', reference: '', date: new Date().toISOString().split('T')[0] });
        setLines([{ accountId: '', debit: 0, credit: 0, description: '' }, { accountId: '', debit: 0, credit: 0, description: '' }]);
        fetchData();
      }
    } catch { toast.error('Failed to create entry'); }
  };

  const handlePost = async (id: string) => {
    try {
      const res = await fetch(`/api/erp/journal-entries/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'posted' }),
      });
      if (res.ok) { toast.success('Entry posted'); fetchData(); }
    } catch { toast.error('Failed to post entry'); }
  };

  if (loading) return <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12" />)}</div>;

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="relative max-w-md flex-1">
          <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
          <Input placeholder="Search entries..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-9" />
        </div>
        <Button onClick={() => setShowDialog(true)} className="gap-1.5"><Plus className="size-4" /> New Entry</Button>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Entry #</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Description</TableHead>
              <TableHead className="text-right">Debit</TableHead>
              <TableHead className="text-right">Credit</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((e) => (
              <TableRow key={e.id}>
                <TableCell className="font-mono text-sm">{e.entryNumber}</TableCell>
                <TableCell className="text-sm">{new Date(e.date).toLocaleDateString()}</TableCell>
                <TableCell className="max-w-[200px] truncate">{e.description}</TableCell>
                <TableCell className="text-right font-mono">{formatCurrency(e.totalDebit)}</TableCell>
                <TableCell className="text-right font-mono">{formatCurrency(e.totalCredit)}</TableCell>
                <TableCell><Badge className={JOURNAL_STATUS_COLORS[e.status] || ''}>{e.status}</Badge></TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="icon" className="size-7" onClick={() => setShowDetail(e)}><Eye className="size-3.5" /></Button>
                    {e.status === 'draft' && (
                      <Button variant="ghost" size="icon" className="size-7" onClick={() => handlePost(e.id)}><CheckCircle2 className="size-3.5 text-emerald-500" /></Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No journal entries found</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </Card>

      {/* Detail Dialog */}
      <Dialog open={!!showDetail} onOpenChange={() => setShowDetail(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle>Journal Entry Detail</DialogTitle></DialogHeader>
          {showDetail && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div><span className="text-muted-foreground">Entry #:</span> <span className="font-mono">{showDetail.entryNumber}</span></div>
                <div><span className="text-muted-foreground">Date:</span> {new Date(showDetail.date).toLocaleDateString()}</div>
                <div><span className="text-muted-foreground">Reference:</span> {showDetail.reference || '—'}</div>
                <div><span className="text-muted-foreground">Status:</span> <Badge className={JOURNAL_STATUS_COLORS[showDetail.status]}>{showDetail.status}</Badge></div>
              </div>
              <Separator />
              <Table>
                <TableHeader><TableRow><TableHead>Account</TableHead><TableHead className="text-right">Debit</TableHead><TableHead className="text-right">Credit</TableHead></TableRow></TableHeader>
                <TableBody>
                  {showDetail.lines?.map((l: JournalLine) => (
                    <TableRow key={l.id}>
                      <TableCell>{l.account?.code} - {l.account?.name}</TableCell>
                      <TableCell className="text-right font-mono">{l.debit > 0 ? formatCurrency(l.debit) : ''}</TableCell>
                      <TableCell className="text-right font-mono">{l.credit > 0 ? formatCurrency(l.credit) : ''}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Create Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-3xl">
          <DialogHeader><DialogTitle>Create Journal Entry</DialogTitle><DialogDescription>Record a new journal entry with debit and credit lines</DialogDescription></DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2"><Label>Date</Label><Input type="date" value={form.date} onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))} /></div>
              <div className="space-y-2"><Label>Description</Label><Input value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} placeholder="Entry description" /></div>
              <div className="space-y-2"><Label>Reference</Label><Input value={form.reference} onChange={(e) => setForm((f) => ({ ...f, reference: e.target.value }))} placeholder="PO / INV number" /></div>
            </div>
            <Separator />
            <div className="space-y-2">
              <div className="flex items-center justify-between"><Label>Lines</Label><Button variant="outline" size="sm" onClick={addLine}>Add Line</Button></div>
              {lines.map((line, i) => (
                <div key={i} className="grid grid-cols-5 gap-2 items-end">
                  <div className="col-span-2">
                    <Select value={line.accountId} onValueChange={(v) => updateLine(i, 'accountId', v)}>
                      <SelectTrigger className="h-9"><SelectValue placeholder="Account" /></SelectTrigger>
                      <SelectContent>{accounts.map((a) => <SelectItem key={a.id} value={a.id}>{a.code} - {a.name}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <Input type="number" placeholder="Debit" value={line.debit || ''} onChange={(e) => updateLine(i, 'debit', parseFloat(e.target.value) || 0)} className="h-9" />
                  <Input type="number" placeholder="Credit" value={line.credit || ''} onChange={(e) => updateLine(i, 'credit', parseFloat(e.target.value) || 0)} className="h-9" />
                  <Button variant="ghost" size="icon" className="size-9" onClick={() => removeLine(i)} disabled={lines.length <= 2}>×</Button>
                </div>
              ))}
              <div className="flex justify-between text-sm font-medium pt-2 border-t">
                <span>Total Debit: {formatCurrency(totalDebit)}</span>
                <span>Total Credit: {formatCurrency(totalCredit)}</span>
              </div>
              {Math.abs(totalDebit - totalCredit) > 0.01 && (
                <p className="text-xs text-red-500">Debits and credits must balance</p>
              )}
            </div>
            <Button onClick={handleCreate} className="w-full" disabled={!form.description || Math.abs(totalDebit - totalCredit) > 0.01}>Create Entry</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
