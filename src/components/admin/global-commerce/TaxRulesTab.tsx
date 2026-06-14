'use client';

import {
  Plus,
  Trash2,
  Calculator,
  Receipt,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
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
import type { TaxRuleItem } from './types';

export function TaxRulesTab() {
  const [rules, setRules] = useState<TaxRuleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [calcOpen, setCalcOpen] = useState(false);
  const [form, setForm] = useState({ name: '', country: 'BD', state: '', rate: '0', type: 'percentage', compound: false, priority: '1', isActive: true });
  const [calcForm, setCalcForm] = useState({ price: '1000', country: 'BD' });

  useEffect(() => { fetchRules(); }, []);

  async function fetchRules() {
    setLoading(true);
    try {
      const res = await fetch('/api/saas/tax-rules');
      if (res.ok) {
        const json = await res.json();
        setRules((json.data || []).map((r: Record<string, unknown>) => ({
          ...r,
          compound: r.compound ?? false,
          priority: r.priority ?? 1,
        })));
      }
    } catch { console.error('Failed to fetch tax rules'); }
    finally { setLoading(false); }
  }

  async function handleCreate() {
    if (!form.name || !form.country) { toast.error('Name and country are required'); return; }
    try {
      const res = await fetch('/api/saas/tax-rules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: form.name, country: form.country, state: form.state || null, rate: parseFloat(form.rate) || 0, type: form.type, compound: form.compound, priority: parseInt(form.priority) || 1, isActive: form.isActive }),
      });
      if (res.ok) { toast.success('Tax rule created'); setCreateOpen(false); fetchRules(); setForm({ name: '', country: 'BD', state: '', rate: '0', type: 'percentage', compound: false, priority: '1', isActive: true }); }
      else { const j = await res.json(); toast.error(j.error || 'Failed'); }
    } catch { toast.error('Failed to create tax rule'); }
  }

  const calcResult = (() => {
    const price = parseFloat(calcForm.price) || 0;
    const matchingRules = rules.filter((r) => r.country === calcForm.country && r.isActive);
    let totalTax = 0;
    let currentPrice = price;
    for (const rule of matchingRules.sort((a, b) => a.priority - b.priority)) {
      const tax = rule.type === 'percentage' ? currentPrice * (rule.rate / 100) : rule.rate;
      totalTax += tax;
      if (rule.compound) currentPrice += tax;
    }
    return { price, totalTax, total: price + totalTax, rulesApplied: matchingRules.length };
  })();

  return (
    <div className="space-y-4">
      <div className="flex justify-end gap-2">
        <Button variant="outline" size="sm" onClick={() => setCalcOpen(true)}><Calculator className="size-4 mr-1" /> Tax Calculator</Button>
        <Button onClick={() => setCreateOpen(true)} className="bg-emerald-600 hover:bg-emerald-700"><Plus className="size-4 mr-1" /> Add Tax Rule</Button>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
          ) : rules.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground">No tax rules configured</div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow><TableHead>Name</TableHead><TableHead>Region</TableHead><TableHead>Rate</TableHead><TableHead>Compound</TableHead><TableHead>Priority</TableHead><TableHead>Status</TableHead></TableRow>
                </TableHeader>
                <TableBody>
                  {rules.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell className="font-medium">{r.name}</TableCell>
                      <TableCell><span className="font-mono">{r.country}</span>{r.state ? ` / ${r.state}` : ' / All'}</TableCell>
                      <TableCell className="font-semibold">{r.type === 'percentage' ? `${r.rate}%` : `৳${r.rate}`}</TableCell>
                      <TableCell>{r.compound ? <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300">Compound</Badge> : <Badge variant="outline">Standard</Badge>}</TableCell>
                      <TableCell>{r.priority}</TableCell>
                      <TableCell><Badge className={r.isActive ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-gray-100 text-gray-700'}>{r.isActive ? 'Active' : 'Inactive'}</Badge></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader><DialogTitle>Add Tax Rule</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2"><Label>Rule Name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Bangladesh VAT" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Country</Label><Input value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} placeholder="BD" maxLength={2} /></div>
              <div className="space-y-2"><Label>State</Label><Input value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} placeholder="Optional" /></div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2"><Label>Rate</Label><Input type="number" step="0.1" value={form.rate} onChange={(e) => setForm({ ...form, rate: e.target.value })} /></div>
              <div className="space-y-2">
                <Label>Type</Label>
                <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="percentage">Percentage</SelectItem><SelectItem value="fixed">Fixed</SelectItem></SelectContent>
                </Select>
              </div>
              <div className="space-y-2"><Label>Priority</Label><Input type="number" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} /></div>
            </div>
            <div className="flex items-center justify-between"><Label>Compound Tax</Label><Switch checked={form.compound} onCheckedChange={(v) => setForm({ ...form, compound: v })} /></div>
            <div className="flex items-center justify-between"><Label>Active</Label><Switch checked={form.isActive} onCheckedChange={(v) => setForm({ ...form, isActive: v })} /></div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleCreate}>Create Rule</Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={calcOpen} onOpenChange={setCalcOpen}>
        <DialogContent className="sm:max-w-[450px]">
          <DialogHeader><DialogTitle>Tax Calculator</DialogTitle><DialogDescription>Calculate tax for a given price and region</DialogDescription></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Price (৳)</Label><Input type="number" value={calcForm.price} onChange={(e) => setCalcForm({ ...calcForm, price: e.target.value })} /></div>
              <div className="space-y-2"><Label>Country</Label><Input value={calcForm.country} onChange={(e) => setCalcForm({ ...calcForm, country: e.target.value })} maxLength={2} /></div>
            </div>
            <Card className="bg-emerald-50 dark:bg-emerald-950/30">
              <CardContent className="p-4 space-y-2">
                <div className="flex justify-between text-sm"><span className="text-muted-foreground">Base Price:</span><span>৳{calcResult.price.toLocaleString()}</span></div>
                <div className="flex justify-between text-sm"><span className="text-muted-foreground">Tax Amount:</span><span className="text-amber-600 font-medium">৳{calcResult.totalTax.toFixed(2)}</span></div>
                <div className="flex justify-between font-semibold border-t pt-2"><span>Total:</span><span className="text-emerald-600">৳{calcResult.total.toFixed(2)}</span></div>
                <p className="text-xs text-muted-foreground">{calcResult.rulesApplied} tax rule(s) applied</p>
              </CardContent>
            </Card>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
