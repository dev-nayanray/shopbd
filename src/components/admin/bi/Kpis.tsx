'use client';

import {
  Plus, Search, Target, TrendingUp, TrendingDown, Minus, MoreHorizontal,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import type { KpiDefinition, KpiSnapshot } from './types';

const catColors: Record<string, string> = {
  sales: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300',
  marketing: 'bg-amber-100 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300',
  finance: 'bg-sky-100 text-sky-700 dark:bg-sky-950/30 dark:text-sky-300',
  operations: 'bg-purple-100 text-purple-700 dark:bg-purple-950/30 dark:text-purple-300',
  customer: 'bg-rose-100 text-rose-700 dark:bg-rose-950/30 dark:text-rose-300',
};

const statusColors: Record<string, string> = {
  'on-track': 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300',
  'at-risk': 'bg-amber-100 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300',
  'off-track': 'bg-red-100 text-red-700 dark:bg-red-950/30 dark:text-red-300',
  'no-target': 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
  'no-data': 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
};

const freqLabels: Record<string, string> = { hourly: 'Hourly', daily: 'Daily', weekly: 'Weekly', monthly: 'Monthly' };

export function Kpis() {
  const [kpis, setKpis] = useState<KpiDefinition[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showDialog, setShowDialog] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [selectedKpi, setSelectedKpi] = useState<KpiDefinition | null>(null);
  const [snapshots, setSnapshots] = useState<KpiSnapshot[]>([]);
  const [form, setForm] = useState<Record<string, string>>({});

  useEffect(() => { fetchKpis(); }, []);

  const fetchKpis = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/bi/kpis');
      const data = await res.json();
      setKpis(data.definitions || []);
    } catch { toast.error('Failed to fetch KPIs'); }
    finally { setLoading(false); }
  };

  const fetchSnapshots = async (kpiId: string) => {
    try {
      const res = await fetch(`/api/bi/kpis?mode=snapshots&kpiId=${kpiId}`);
      const data = await res.json();
      setSnapshots(data.snapshots || []);
    } catch { toast.error('Failed to fetch KPI history'); }
  };

  const handleCreate = async () => {
    try {
      await fetch('/api/bi/kpis', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: form.name, category: form.category || 'operations', formula: form.formula, target: form.target ? parseFloat(form.target) : null, unit: form.unit, frequency: form.frequency || 'daily' }),
      });
      toast.success('KPI created'); setShowDialog(false); setForm({}); fetchKpis();
    } catch { toast.error('Failed to create KPI'); }
  };

  const handleDelete = async (id: string) => {
    try { await fetch(`/api/bi/kpis?id=${id}`, { method: 'DELETE' }); toast.success('KPI deleted'); fetchKpis(); }
    catch { toast.error('Failed to delete KPI'); }
  };

  const getStatus = (kpi: KpiDefinition) => {
    if (!kpi.target) return 'no-target';
    const cur = kpi.snapshots?.[0]?.value;
    if (!cur) return 'no-data';
    const r = cur / kpi.target;
    return r >= 0.9 ? 'on-track' : r >= 0.7 ? 'at-risk' : 'off-track';
  };

  const getTrend = (kpi: KpiDefinition) => {
    const cur = kpi.snapshots?.[0]?.value, prev = kpi.snapshots?.[0]?.previousValue;
    if (!cur || !prev) return 'neutral';
    return cur > prev ? 'up' : cur < prev ? 'down' : 'neutral';
  };

  const filtered = kpis.filter(k => k.name.toLowerCase().includes(search.toLowerCase()) || k.category.toLowerCase().includes(search.toLowerCase()));

  if (loading) return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">{Array.from({ length: 3 }).map((_, i) => <Card key={i}><CardContent className="p-4"><Skeleton className="h-20 w-full" /></CardContent></Card>)}</div>
      <Card><CardContent className="p-0"><Skeleton className="h-64 w-full" /></CardContent></Card>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">Total KPIs</div><div className="text-2xl font-bold">{kpis.length}</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">On Track</div><div className="text-2xl font-bold text-emerald-600">{kpis.filter(k => getStatus(k) === 'on-track').length}</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">At Risk / Off Track</div><div className="text-2xl font-bold text-amber-600">{kpis.filter(k => ['at-risk','off-track'].includes(getStatus(k))).length}</div></CardContent></Card>
      </div>

      <div className="flex items-center justify-between gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search KPIs..." className="pl-9" />
        </div>
        <Button onClick={() => { setForm({}); setShowDialog(true); }}><Plus className="size-4 mr-1" /> New KPI</Button>
      </div>

      <Card><CardContent className="p-0">
        <Table>
          <TableHeader><TableRow>
            <TableHead>Name</TableHead><TableHead>Category</TableHead><TableHead className="hidden sm:table-cell">Target</TableHead>
            <TableHead>Trend</TableHead><TableHead>Status</TableHead><TableHead className="hidden md:table-cell">Frequency</TableHead><TableHead className="text-right">Actions</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No KPIs found.</TableCell></TableRow>
            ) : filtered.map(kpi => {
              const trend = getTrend(kpi), status = getStatus(kpi);
              return (
                <TableRow key={kpi.id}>
                  <TableCell><div className="flex items-center gap-2"><Target className="size-4 text-emerald-600 shrink-0" /><span className="font-medium">{kpi.name}</span></div></TableCell>
                  <TableCell><Badge className={`text-[10px] ${catColors[kpi.category] || catColors.operations}`}>{kpi.category}</Badge></TableCell>
                  <TableCell className="hidden sm:table-cell">{kpi.target ? `${kpi.target}${kpi.unit === 'percent' ? '%' : kpi.unit === 'currency' ? ' ৳' : ''}` : '—'}</TableCell>
                  <TableCell>{trend === 'up' ? <TrendingUp className="size-4 text-emerald-600" /> : trend === 'down' ? <TrendingDown className="size-4 text-red-500" /> : <Minus className="size-4 text-gray-400" />}</TableCell>
                  <TableCell><Badge className={`text-[10px] ${statusColors[status]}`}>{status.replace('-', ' ')}</Badge></TableCell>
                  <TableCell className="hidden md:table-cell"><Badge variant="outline" className="text-[10px]">{freqLabels[kpi.frequency] || kpi.frequency}</Badge></TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="sm" onClick={() => { setSelectedKpi(kpi); fetchSnapshots(kpi.id); setShowHistory(true); }}><TrendingUp className="size-4" /></Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild><Button variant="ghost" size="sm"><MoreHorizontal className="size-4" /></Button></DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => { setSelectedKpi(kpi); setForm({ name: kpi.name, category: kpi.category, formula: kpi.formula, target: kpi.target?.toString() || '', unit: kpi.unit || '', frequency: kpi.frequency }); setShowDialog(true); }}>Edit</DropdownMenuItem>
                          <DropdownMenuItem className="text-red-600" onClick={() => handleDelete(kpi.id)}>Delete</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </CardContent></Card>

      {/* Create/Edit Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>{selectedKpi ? 'Edit KPI' : 'Create KPI'}</DialogTitle><DialogDescription>Define a key performance indicator</DialogDescription></DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Name</Label><Input value={form.name || ''} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="KPI name" /></div>
              <div><Label>Category</Label><Select value={form.category || 'operations'} onValueChange={v => setForm({ ...form, category: v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{['sales','marketing','finance','operations','customer'].map(c => <SelectItem key={c} value={c}>{c.charAt(0).toUpperCase()+c.slice(1)}</SelectItem>)}</SelectContent></Select></div>
            </div>
            <div><Label>Formula / Data Source</Label><Textarea value={form.formula || ''} onChange={e => setForm({ ...form, formula: e.target.value })} placeholder="e.g., SUM(orders.total) WHERE date = TODAY()" /></div>
            <div className="grid grid-cols-3 gap-4">
              <div><Label>Target</Label><Input type="number" value={form.target || ''} onChange={e => setForm({ ...form, target: e.target.value })} placeholder="100" /></div>
              <div><Label>Unit</Label><Select value={form.unit || 'count'} onValueChange={v => setForm({ ...form, unit: v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{['count','currency','percent'].map(u => <SelectItem key={u} value={u}>{u === 'currency' ? 'Currency (৳)' : u === 'percent' ? 'Percent (%)' : 'Count'}</SelectItem>)}</SelectContent></Select></div>
              <div><Label>Frequency</Label><Select value={form.frequency || 'daily'} onValueChange={v => setForm({ ...form, frequency: v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{['hourly','daily','weekly','monthly'].map(f => <SelectItem key={f} value={f}>{freqLabels[f]}</SelectItem>)}</SelectContent></Select></div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowDialog(false)}>Cancel</Button>
              <Button onClick={handleCreate} disabled={!form.name}>{selectedKpi ? 'Update' : 'Create'}</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* History Dialog */}
      <Dialog open={showHistory} onOpenChange={setShowHistory}>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle className="flex items-center gap-2"><Target className="size-5 text-emerald-600" />{selectedKpi?.name} — History</DialogTitle><DialogDescription>KPI snapshot history</DialogDescription></DialogHeader>
          <div className="space-y-4">
            {snapshots.length > 0 ? (
              <>
                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={snapshots.map(s => ({ period: new Date(s.period).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), value: s.value, target: s.target }))}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" /><XAxis dataKey="period" className="text-xs" /><YAxis className="text-xs" /><Tooltip />
                      <Line type="monotone" dataKey="value" stroke="#10b981" strokeWidth={2} name="Value" />
                      <Line type="monotone" dataKey="target" stroke="#f59e0b" strokeWidth={2} strokeDasharray="5 5" name="Target" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <div className="max-h-32 overflow-y-auto">
                  <Table><TableHeader><TableRow><TableHead>Period</TableHead><TableHead>Value</TableHead><TableHead>Target</TableHead><TableHead>Change</TableHead></TableRow></TableHeader>
                    <TableBody>{snapshots.slice(0, 8).map(s => (
                      <TableRow key={s.id}>
                        <TableCell className="text-sm">{new Date(s.period).toLocaleDateString()}</TableCell>
                        <TableCell className="font-medium">{s.value}</TableCell>
                        <TableCell>{s.target || '—'}</TableCell>
                        <TableCell>{s.previousValue ? <span className={s.value >= s.previousValue ? 'text-emerald-600' : 'text-red-500'}>{((s.value - s.previousValue) / s.previousValue * 100).toFixed(1)}%</span> : '—'}</TableCell>
                      </TableRow>
                    ))}</TableBody>
                  </Table>
                </div>
              </>
            ) : <div className="text-center py-8 text-muted-foreground"><TrendingUp className="mx-auto mb-2 size-8 text-muted-foreground/50" /><p className="text-sm">No snapshot data available</p></div>}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default Kpis;
