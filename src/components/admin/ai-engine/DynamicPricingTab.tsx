'use client';

import {
  DollarSign, Loader2, Plus, Trash2,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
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
import { Switch } from '@/components/ui/switch';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { formatPrice } from '@/lib/utils-ecommerce';
import type { DynamicPricingRuleItem } from './types';

export function DynamicPricingTab() {
  const [rules, setRules] = useState<DynamicPricingRuleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [productId, setProductId] = useState('');
  const [suggestions, setSuggestions] = useState<{ productName: string; currentPrice: number; suggestedPrice: number; reason: string; confidence: number }[]>([]);
  const [pricingLoading, setPricingLoading] = useState(false);
  const [form, setForm] = useState({ name: '', strategy: 'competitor', minPrice: '', maxPrice: '', adjustmentValue: '', adjustmentType: 'percent' });

  useEffect(() => { fetchRules(); }, []);

  async function fetchRules() {
    setLoading(true);
    try {
      const res = await fetch('/api/saas/ai/pricing');
      if (res.ok) { const json = await res.json(); setRules(json.data || json.rules || []); }
    } catch { console.error('Failed to fetch pricing rules'); }
    finally { setLoading(false); }
  }

  async function handleCreateRule() {
    if (!form.name) { toast.error('Rule name required'); return; }
    try {
      const res = await fetch('/api/saas/ai/pricing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          condition: JSON.stringify({ strategy: form.strategy, minPrice: form.minPrice, maxPrice: form.maxPrice }),
          adjustment: JSON.stringify({ type: form.adjustmentType, value: parseFloat(form.adjustmentValue) || 0 }),
        }),
      });
      if (res.ok) { toast.success('Pricing rule created'); setCreateOpen(false); fetchRules(); }
    } catch { toast.error('Failed to create rule'); }
  }

  async function handleToggleRule(id: string, isActive: boolean) {
    try {
      const res = await fetch('/api/saas/ai/pricing', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, isActive: !isActive }),
      });
      if (res.ok) { toast.success(`Rule ${!isActive ? 'activated' : 'deactivated'}`); fetchRules(); }
    } catch { toast.error('Failed to toggle rule'); }
  }

  async function getPriceSuggestions() {
    if (!productId) { toast.error('Product ID is required'); return; }
    setPricingLoading(true);
    setSuggestions([]);
    try {
      const res = await fetch('/api/saas/ai/pricing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId }),
      });
      if (res.ok) {
        const json = await res.json();
        setSuggestions(json.data?.suggestions || json.suggestions || []);
        toast.success('Pricing suggestions generated');
      } else { toast.error('Failed to get suggestions'); }
    } catch { toast.error('Failed to get pricing suggestions'); }
    finally { setPricingLoading(false); }
  }

  const simulationData = Array.from({ length: 7 }).map((_, i) => ({
    day: `Day ${i + 1}`,
    revenue: Math.floor(50000 + Math.random() * 30000),
    profit: Math.floor(12000 + Math.random() * 8000),
  }));

  const strategyColor: Record<string, string> = {
    competitor: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
    demand: 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300',
    time: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Dynamic Pricing Rules</h2>
        <Button onClick={() => setCreateOpen(true)} className="bg-emerald-600 hover:bg-emerald-700"><Plus className="size-4 mr-1" /> Add Rule</Button>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-3">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-12 bg-muted animate-pulse rounded" />)}</div>
          ) : rules.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground">No pricing rules yet</div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Strategy</TableHead><TableHead>Min/Max</TableHead><TableHead>Status</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader>
                <TableBody>
                  {rules.map((rule) => {
                    let condition: Record<string, unknown> = {};
                    try { condition = JSON.parse(rule.condition); } catch { /* invalid JSON */ }
                    return (
                      <TableRow key={rule.id}>
                        <TableCell className="font-medium">{rule.name}</TableCell>
                        <TableCell><Badge className={strategyColor[(condition.strategy as string) || ''] || ''}>{(condition.strategy as string) || 'custom'}</Badge></TableCell>
                        <TableCell className="text-sm">{condition.minPrice ? formatPrice(Number(condition.minPrice)) : '—'} / {condition.maxPrice ? formatPrice(Number(condition.maxPrice)) : '—'}</TableCell>
                        <TableCell><Switch checked={rule.isActive} onCheckedChange={() => handleToggleRule(rule.id, rule.isActive)} /></TableCell>
                        <TableCell><Button variant="ghost" size="icon" className="size-8 text-red-500"><Trash2 className="size-4" /></Button></TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Price Simulation</CardTitle><CardDescription>Projected impact of dynamic pricing</CardDescription></CardHeader>
        <CardContent>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={simulationData}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `৳${(v / 1000).toFixed(0)}k`} />
                <Tooltip formatter={(value: number) => formatPrice(value)} />
                <Bar dataKey="revenue" fill="#10b981" radius={[4, 4, 0, 0]} name="Revenue" />
                <Bar dataKey="profit" fill="#059669" radius={[4, 4, 0, 0]} name="Profit" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Price Suggestion Engine</CardTitle><CardDescription>Get AI-powered pricing suggestions for products</CardDescription></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2"><Label>Product ID</Label><Input value={productId} onChange={(e) => setProductId(e.target.value)} placeholder="Enter product ID" /></div>
            <div className="flex items-end">
              <Button className="bg-emerald-600 hover:bg-emerald-700 w-full" onClick={getPriceSuggestions} disabled={pricingLoading}>
                {pricingLoading ? <Loader2 className="size-4 mr-2 animate-spin" /> : <DollarSign className="size-4 mr-2" />}
                {pricingLoading ? 'Analyzing...' : 'Get Suggestions'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {suggestions.length > 0 && (
        <div className="space-y-3">
          {suggestions.map((s, i) => {
            const diff = s.suggestedPrice - s.currentPrice;
            const pctChange = s.currentPrice > 0 ? ((diff / s.currentPrice) * 100).toFixed(1) : '0';
            const isIncrease = diff > 0;
            return (
              <Card key={i}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold">{s.productName}</div>
                      <div className="text-sm text-muted-foreground mt-1">{s.reason}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-muted-foreground">Current: {formatPrice(s.currentPrice)}</div>
                      <div className={`text-lg font-bold ${isIncrease ? 'text-emerald-600' : 'text-amber-600'}`}>
                        {formatPrice(s.suggestedPrice)}
                        <span className="text-xs ml-1">({isIncrease ? '+' : ''}{pctChange}%)</span>
                      </div>
                      <Badge variant="outline" className="mt-1">Confidence: {s.confidence}%</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader><DialogTitle>Create Pricing Rule</DialogTitle><DialogDescription>Define a new dynamic pricing strategy</DialogDescription></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2"><Label>Rule Name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Weekend Discount Rule" /></div>
            <div className="space-y-2"><Label>Strategy</Label>
              <Select value={form.strategy} onValueChange={(v) => setForm({ ...form, strategy: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="competitor">Competitor-Based</SelectItem>
                  <SelectItem value="demand">Demand-Based</SelectItem>
                  <SelectItem value="time">Time-Based</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Min Price (৳)</Label><Input type="number" value={form.minPrice} onChange={(e) => setForm({ ...form, minPrice: e.target.value })} placeholder="0" /></div>
              <div className="space-y-2"><Label>Max Price (৳)</Label><Input type="number" value={form.maxPrice} onChange={(e) => setForm({ ...form, maxPrice: e.target.value })} placeholder="99999" /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Adjustment Type</Label>
                <Select value={form.adjustmentType} onValueChange={(v) => setForm({ ...form, adjustmentType: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="percent">Percentage</SelectItem><SelectItem value="fixed">Fixed Amount</SelectItem></SelectContent>
                </Select>
              </div>
              <div className="space-y-2"><Label>Adjustment Value</Label><Input type="number" value={form.adjustmentValue} onChange={(e) => setForm({ ...form, adjustmentValue: e.target.value })} placeholder="10" /></div>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleCreateRule}>Create Rule</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
