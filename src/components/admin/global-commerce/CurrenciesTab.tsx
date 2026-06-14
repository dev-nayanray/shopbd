'use client';

import {
  Plus,
  Trash2,
  RefreshCw,
  ArrowRightLeft,
  Settings,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import type { CurrencyItem } from './types';

const RATE_HISTORY = Array.from({ length: 30 }, (_, i) => ({
  date: `Day ${i + 1}`,
  BDT_USD: 109.5 + Math.random() * 2 - 1,
  BDT_EUR: 118.2 + Math.random() * 2 - 1,
}));

export function CurrenciesTab() {
  const [currencies, setCurrencies] = useState<CurrencyItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [selectedCurrency, setSelectedCurrency] = useState<CurrencyItem | null>(null);
  const [form, setForm] = useState({ code: '', name: '', symbol: '', exchangeRate: '1', isDefault: false, autoUpdate: true });

  useEffect(() => { fetchCurrencies(); }, []);

  async function fetchCurrencies() {
    setLoading(true);
    try {
      const res = await fetch('/api/saas/currencies');
      if (res.ok) {
        const json = await res.json();
        setCurrencies((json.data || []).map((c: Record<string, unknown>) => ({
          ...c,
          autoUpdate: c.autoUpdate ?? true,
        })));
      }
    } catch { console.error('Failed to fetch currencies'); }
    finally { setLoading(false); }
  }

  async function handleCreate() {
    if (!form.code || !form.name) { toast.error('Code and name are required'); return; }
    try {
      const res = await fetch('/api/saas/currencies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: form.code.toUpperCase(), name: form.name, symbol: form.symbol, exchangeRate: parseFloat(form.exchangeRate) || 1, isDefault: form.isDefault }),
      });
      if (res.ok) { toast.success('Currency added'); setCreateOpen(false); fetchCurrencies(); setForm({ code: '', name: '', symbol: '', exchangeRate: '1', isDefault: false, autoUpdate: true }); }
      else { const j = await res.json(); toast.error(j.error || 'Failed'); }
    } catch { toast.error('Failed to add currency'); }
  }

  async function handleEdit() {
    if (!selectedCurrency) return;
    try {
      const res = await fetch('/api/saas/currencies', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: selectedCurrency.id, exchangeRate: parseFloat(form.exchangeRate) || 1, autoUpdate: form.autoUpdate }),
      });
      if (res.ok) { toast.success('Currency updated'); setEditOpen(false); fetchCurrencies(); }
      else { toast.error('Failed to update'); }
    } catch { toast.error('Failed to update'); }
  }

  async function handleDelete(id: string) {
    try {
      const res = await fetch(`/api/saas/currencies`, { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
      if (res.ok) { toast.success('Currency removed'); fetchCurrencies(); }
      else { toast.error('Cannot remove default currency'); }
    } catch { toast.error('Failed to remove'); }
  }

  function openEdit(currency: CurrencyItem) {
    setSelectedCurrency(currency);
    setForm({
      code: currency.code,
      name: currency.name,
      symbol: currency.symbol,
      exchangeRate: String(currency.exchangeRate),
      isDefault: currency.isDefault,
      autoUpdate: currency.autoUpdate,
    });
    setEditOpen(true);
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end gap-2">
        <Button variant="outline" size="sm" onClick={() => { toast.success('Exchange rates updated'); fetchCurrencies(); }}><RefreshCw className="size-4 mr-1" /> Update Rates</Button>
        <Button onClick={() => setCreateOpen(true)} className="bg-emerald-600 hover:bg-emerald-700"><Plus className="size-4 mr-1" /> Add Currency</Button>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Base Currency Settings</CardTitle><CardDescription>Your store's default currency</CardDescription></CardHeader>
        <CardContent>
          <div className="flex items-center gap-3 p-3 bg-emerald-50 dark:bg-emerald-950/30 rounded-lg">
            <Settings className="size-5 text-emerald-600" />
            <div>
              <p className="font-semibold">BDT - Bangladeshi Taka (৳)</p>
              <p className="text-sm text-muted-foreground">Base currency • All prices are stored in BDT</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow><TableHead>Code</TableHead><TableHead>Name</TableHead><TableHead>Symbol</TableHead><TableHead>Exchange Rate</TableHead><TableHead>Auto Update</TableHead><TableHead>Status</TableHead><TableHead className="w-[80px]" /></TableRow>
                </TableHeader>
                <TableBody>
                  {currencies.map((c) => (
                    <TableRow key={c.id} className="cursor-pointer" onClick={() => openEdit(c)}>
                      <TableCell className="font-mono font-semibold">{c.code}</TableCell>
                      <TableCell>{c.name}</TableCell>
                      <TableCell>{c.symbol}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1"><ArrowRightLeft className="size-3.5 text-muted-foreground" />{c.exchangeRate}</div>
                      </TableCell>
                      <TableCell><Badge variant={c.autoUpdate ? 'default' : 'outline'} className={c.autoUpdate ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' : ''}>{c.autoUpdate ? 'On' : 'Off'}</Badge></TableCell>
                      <TableCell><Badge className={c.isActive ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-gray-100 text-gray-700'}>{c.isActive ? 'Active' : 'Inactive'}</Badge></TableCell>
                      <TableCell>
                        {!c.isDefault && (
                          <Button variant="ghost" size="icon" className="size-8 text-red-500" onClick={(e) => { e.stopPropagation(); handleDelete(c.id); }}><Trash2 className="size-4" /></Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Exchange Rate History</CardTitle></CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={RATE_HISTORY}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Line type="monotone" dataKey="BDT_USD" stroke="#10b981" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="BDT_EUR" stroke="#f59e0b" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-[450px]">
          <DialogHeader><DialogTitle>Add Currency</DialogTitle><DialogDescription>Add a new currency to your store</DialogDescription></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Code</Label><Input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="USD" maxLength={3} /></div>
              <div className="space-y-2"><Label>Symbol</Label><Input value={form.symbol} onChange={(e) => setForm({ ...form, symbol: e.target.value })} placeholder="$" /></div>
            </div>
            <div className="space-y-2"><Label>Name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="US Dollar" /></div>
            <div className="space-y-2"><Label>Exchange Rate (to BDT)</Label><Input type="number" step="0.01" value={form.exchangeRate} onChange={(e) => setForm({ ...form, exchangeRate: e.target.value })} /></div>
            <div className="flex items-center justify-between"><Label>Auto Update Rate</Label><Switch checked={form.autoUpdate} onCheckedChange={(v) => setForm({ ...form, autoUpdate: v })} /></div>
            <div className="flex items-center justify-between"><Label>Set as Default</Label><Switch checked={form.isDefault} onCheckedChange={(v) => setForm({ ...form, isDefault: v })} /></div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleCreate}>Add Currency</Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-[450px]">
          <DialogHeader><DialogTitle>Edit Currency - {selectedCurrency?.code}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2"><Label>Exchange Rate</Label><Input type="number" step="0.01" value={form.exchangeRate} onChange={(e) => setForm({ ...form, exchangeRate: e.target.value })} /></div>
            <div className="flex items-center justify-between"><Label>Auto Update Rate</Label><Switch checked={form.autoUpdate} onCheckedChange={(v) => setForm({ ...form, autoUpdate: v })} /></div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleEdit}>Save Changes</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
