'use client';

import { Plus, Search, Edit, FolderTree } from 'lucide-react';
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
import { ACCOUNT_TYPE_COLORS, ACCOUNT_TYPE_LABELS, formatCurrency } from './types';
import type { ChartOfAccount } from './types';

export function ErpChartOfAccounts() {
  const [accounts, setAccounts] = useState<ChartOfAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [showDialog, setShowDialog] = useState(false);
  const [editAccount, setEditAccount] = useState<ChartOfAccount | null>(null);
  const [form, setForm] = useState({ code: '', name: '', type: 'asset', subType: '', balance: 0 });

  const fetchAccounts = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (typeFilter && typeFilter !== 'all') params.set('type', typeFilter);
      const res = await fetch(`/api/erp/accounts?${params}`);
      if (res.ok) {
        const json = await res.json();
        setAccounts(json.accounts || []);
      }
    } catch { toast.error('Failed to fetch accounts'); }
    finally { setLoading(false); }
  }, [typeFilter]);

  useEffect(() => { fetchAccounts(); }, [fetchAccounts]);

  const filtered = accounts.filter((a) =>
    a.code.toLowerCase().includes(search.toLowerCase()) ||
    a.name.toLowerCase().includes(search.toLowerCase())
  );

  const grouped = filtered.reduce((acc, a) => {
    if (!acc[a.type]) acc[a.type] = [];
    acc[a.type].push(a);
    return acc;
  }, {} as Record<string, ChartOfAccount[]>);

  const handleSave = async () => {
    try {
      const url = editAccount ? `/api/erp/accounts` : '/api/erp/accounts';
      const method = editAccount ? 'PUT' : 'POST';
      const body = editAccount ? { ...form, id: editAccount.id } : form;
      const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      if (res.ok) {
        toast.success(editAccount ? 'Account updated' : 'Account created');
        setShowDialog(false);
        setEditAccount(null);
        setForm({ code: '', name: '', type: 'asset', subType: '', balance: 0 });
        fetchAccounts();
      }
    } catch { toast.error('Failed to save account'); }
  };

  const openEdit = (account: ChartOfAccount) => {
    setEditAccount(account);
    setForm({ code: account.code, name: account.name, type: account.type, subType: account.subType || '', balance: account.balance });
    setShowDialog(true);
  };

  const openCreate = () => {
    setEditAccount(null);
    setForm({ code: '', name: '', type: 'asset', subType: '', balance: 0 });
    setShowDialog(true);
  };

  if (loading) return <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12" />)}</div>;

  const typeOrder = ['asset', 'liability', 'equity', 'revenue', 'expense'];

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex gap-2 flex-1 max-w-md">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
            <Input placeholder="Search accounts..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-9" />
          </div>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-36 h-9"><SelectValue placeholder="Type" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              {typeOrder.map((t) => <SelectItem key={t} value={t}>{ACCOUNT_TYPE_LABELS[t]}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <Button onClick={openCreate} className="gap-1.5"><Plus className="size-4" /> Add Account</Button>
      </div>

      {typeOrder.filter((t) => grouped[t]).map((type) => (
        <Card key={type}>
          <div className="p-4 border-b flex items-center gap-2">
            <FolderTree className="size-4 text-muted-foreground" />
            <h3 className="font-semibold">{ACCOUNT_TYPE_LABELS[type]}</h3>
            <Badge variant="outline" className="text-xs">{grouped[type].length}</Badge>
          </div>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-24">Code</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead className="w-32">Sub Type</TableHead>
                  <TableHead className="w-28 text-right">Balance</TableHead>
                  <TableHead className="w-24">Status</TableHead>
                  <TableHead className="w-20 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {grouped[type].map((a) => (
                  <TableRow key={a.id}>
                    <TableCell className="font-mono text-sm">{a.code}</TableCell>
                    <TableCell className="font-medium">{a.name}</TableCell>
                    <TableCell><span className="text-xs text-muted-foreground">{a.subType || '—'}</span></TableCell>
                    <TableCell className="text-right font-mono">{formatCurrency(a.balance)}</TableCell>
                    <TableCell><Badge className={ACCOUNT_TYPE_COLORS[a.type] || ''} variant="outline">{a.isActive ? 'Active' : 'Inactive'}</Badge></TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" className="size-7" onClick={() => openEdit(a)}><Edit className="size-3.5" /></Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ))}

      {filtered.length === 0 && (
        <Card><CardContent className="py-12 text-center text-muted-foreground">No accounts found. Create one to get started.</CardContent></Card>
      )}

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editAccount ? 'Edit Account' : 'New Account'}</DialogTitle><DialogDescription>{editAccount ? 'Update account details' : 'Add a new account to the chart of accounts'}</DialogDescription></DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Code</Label><Input value={form.code} onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))} placeholder="e.g., 1000" /></div>
              <div className="space-y-2"><Label>Type</Label><Select value={form.type} onValueChange={(v) => setForm((f) => ({ ...f, type: v }))}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{typeOrder.map((t) => <SelectItem key={t} value={t}>{ACCOUNT_TYPE_LABELS[t]}</SelectItem>)}</SelectContent></Select></div>
            </div>
            <div className="space-y-2"><Label>Name</Label><Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Account name" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Sub Type</Label><Input value={form.subType} onChange={(e) => setForm((f) => ({ ...f, subType: e.target.value }))} placeholder="e.g., current_asset" /></div>
              <div className="space-y-2"><Label>Opening Balance</Label><Input type="number" value={form.balance} onChange={(e) => setForm((f) => ({ ...f, balance: parseFloat(e.target.value) || 0 }))} /></div>
            </div>
            <Button onClick={handleSave} className="w-full" disabled={!form.code || !form.name}>{editAccount ? 'Update Account' : 'Create Account'}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
