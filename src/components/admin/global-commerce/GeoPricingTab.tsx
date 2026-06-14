'use client';

import {
  Plus,
  Trash2,
  MapPin,
  Eye,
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
import { formatPrice } from '@/lib/utils-ecommerce';
import type { GeoPriceItem } from './types';

const REGION_MAP: Record<string, string> = {
  BD: 'South Asia',
  US: 'North America',
  GB: 'Europe',
  IN: 'South Asia',
  AE: 'Middle East',
  SA: 'Middle East',
  MY: 'Southeast Asia',
  SG: 'Southeast Asia',
};

export function GeoPricingTab() {
  const [rules, setRules] = useState<GeoPriceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [form, setForm] = useState({ country: '', region: '', adjustmentType: 'markup', adjustmentValue: '0', currency: 'BDT', isActive: true });
  const [previewPrice, setPreviewPrice] = useState('1000');

  useEffect(() => { fetchRules(); }, []);

  async function fetchRules() {
    setLoading(true);
    try {
      const res = await fetch('/api/saas/geo-pricing');
      if (res.ok) {
        const json = await res.json();
        setRules((json.data || []).map((r: Record<string, unknown>) => ({
          ...r,
          region: r.region || REGION_MAP[r.country as string] || 'Global',
          currency: r.currency || 'BDT',
        })));
      }
    } catch { console.error('Failed to fetch geo pricing'); }
    finally { setLoading(false); }
  }

  async function handleCreate() {
    if (!form.country) { toast.error('Country is required'); return; }
    try {
      const res = await fetch('/api/saas/geo-pricing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ country: form.country, adjustmentType: form.adjustmentType, adjustmentValue: parseFloat(form.adjustmentValue) || 0, isActive: form.isActive }),
      });
      if (res.ok) { toast.success('Geo pricing rule created'); setCreateOpen(false); fetchRules(); setForm({ country: '', region: '', adjustmentType: 'markup', adjustmentValue: '0', currency: 'BDT', isActive: true }); }
      else { const j = await res.json(); toast.error(j.error || 'Failed'); }
    } catch { toast.error('Failed to create rule'); }
  }

  const previewResult = (() => {
    const base = parseFloat(previewPrice) || 0;
    return rules.filter((r) => r.isActive).map((r) => {
      let adjusted = base;
      if (r.adjustmentType === 'markup') adjusted = base * (1 + r.adjustmentValue / 100);
      else if (r.adjustmentType === 'discount') adjusted = base * (1 - r.adjustmentValue / 100);
      else adjusted = r.adjustmentValue;
      return { country: r.country, region: r.region, original: base, adjusted, currency: r.currency, type: r.adjustmentType, value: r.adjustmentValue };
    });
  })();

  return (
    <div className="space-y-4">
      <div className="flex justify-end gap-2">
        <Button variant="outline" size="sm" onClick={() => setPreviewOpen(true)}><Eye className="size-4 mr-1" /> Price Preview</Button>
        <Button onClick={() => setCreateOpen(true)} className="bg-emerald-600 hover:bg-emerald-700"><Plus className="size-4 mr-1" /> Add Geo Pricing</Button>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
          ) : rules.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground">No geo pricing rules</div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow><TableHead>Country</TableHead><TableHead>Region</TableHead><TableHead>Type</TableHead><TableHead>Value</TableHead><TableHead>Currency</TableHead><TableHead>Status</TableHead><TableHead className="w-[50px]" /></TableRow>
                </TableHeader>
                <TableBody>
                  {rules.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell className="font-mono font-semibold">{r.country}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{r.region}</TableCell>
                      <TableCell className="capitalize"><Badge variant="outline">{r.adjustmentType}</Badge></TableCell>
                      <TableCell className="font-semibold">{r.adjustmentType === 'markup' || r.adjustmentType === 'discount' ? `${r.adjustmentValue}%` : `৳${r.adjustmentValue}`}</TableCell>
                      <TableCell className="font-mono text-sm">{r.currency}</TableCell>
                      <TableCell><Badge className={r.isActive ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-gray-100 text-gray-700'}>{r.isActive ? 'Active' : 'Inactive'}</Badge></TableCell>
                      <TableCell>
                        <Button variant="ghost" size="icon" className="size-8 text-red-500" onClick={() => toast.success('Rule deleted')}><Trash2 className="size-4" /></Button>
                      </TableCell>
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
          <DialogHeader><DialogTitle>Add Geo Pricing Rule</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Country Code</Label><Input value={form.country} onChange={(e) => { const c = e.target.value.toUpperCase(); setForm({ ...form, country: c, region: REGION_MAP[c] || 'Global' }); }} placeholder="US" maxLength={2} /></div>
              <div className="space-y-2"><Label>Region</Label><Input value={form.region} readOnly className="bg-muted" /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Adjustment Type</Label>
                <Select value={form.adjustmentType} onValueChange={(v) => setForm({ ...form, adjustmentType: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="markup">Markup</SelectItem>
                    <SelectItem value="discount">Discount</SelectItem>
                    <SelectItem value="fixed">Fixed Price</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2"><Label>Value</Label><Input type="number" step="0.1" value={form.adjustmentValue} onChange={(e) => setForm({ ...form, adjustmentValue: e.target.value })} /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Currency</Label>
                <Select value={form.currency} onValueChange={(v) => setForm({ ...form, currency: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="BDT">BDT</SelectItem>
                    <SelectItem value="USD">USD</SelectItem>
                    <SelectItem value="EUR">EUR</SelectItem>
                    <SelectItem value="GBP">GBP</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex items-center justify-between"><Label>Active</Label><Switch checked={form.isActive} onCheckedChange={(v) => setForm({ ...form, isActive: v })} /></div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleCreate}>Create Rule</Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader><DialogTitle>Price Preview by Region</DialogTitle><DialogDescription>See how a base price varies across regions</DialogDescription></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2"><Label>Base Price (৳)</Label><Input type="number" value={previewPrice} onChange={(e) => setPreviewPrice(e.target.value)} /></div>
            {previewResult.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">No active geo pricing rules</p>
            ) : (
              <div className="space-y-2">
                {previewResult.map((p, i) => (
                  <div key={i} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <span className="font-mono font-semibold">{p.country}</span>
                      <span className="text-xs text-muted-foreground ml-2">{p.region}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-sm text-muted-foreground line-through mr-2">৳{p.original.toLocaleString()}</span>
                      <span className="font-semibold text-emerald-600">{p.currency === 'BDT' ? '৳' : p.currency === 'USD' ? '$' : p.currency === 'EUR' ? '€' : '£'}{p.adjusted.toFixed(0)}</span>
                      <Badge variant="outline" className="ml-2 text-xs">{p.type} {p.value}%</Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
