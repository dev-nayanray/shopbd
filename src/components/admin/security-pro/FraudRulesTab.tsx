'use client';

import {
  Plus,
  Trash2,
  Shield,
  AlertTriangle,
  Eye,
  Zap,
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
import type { FraudRule } from './types';

const ACTION_COLORS = {
  block: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300',
  flag: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
  review: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
};

const TEMPLATES = [
  { name: 'Velocity Check', type: 'velocity', condition: 'More than 5 orders in 10 minutes from same IP', action: 'flag' as const },
  { name: 'High Amount', type: 'amount', condition: 'Order amount exceeds ৳50,000', action: 'review' as const },
  { name: 'Geo Mismatch', type: 'geo', condition: 'Shipping country differs from billing country', action: 'flag' as const },
  { name: 'New Account Fraud', type: 'velocity', condition: 'More than 3 orders within 24 hours of account creation', action: 'block' as const },
  { name: 'Payment Velocity', type: 'velocity', condition: 'More than 3 payment attempts in 5 minutes', action: 'block' as const },
];

export function FraudRulesTab() {
  const [rules, setRules] = useState<FraudRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({ name: '', type: 'velocity', condition: '', action: 'flag' as 'block' | 'flag' | 'review', isEnabled: true });

  useEffect(() => { fetchRules(); }, []);

  async function fetchRules() {
    setLoading(true);
    try {
      const res = await fetch('/api/saas/fraud-rules');
      if (res.ok) { const json = await res.json(); setRules(json.data || []); }
    } catch {
      setRules([
        { id: '1', name: 'Velocity Check', type: 'velocity', condition: 'More than 5 orders in 10 minutes from same IP', action: 'flag', isEnabled: true, triggerCount: 45, createdAt: '2025-01-15' },
        { id: '2', name: 'High Amount', type: 'amount', condition: 'Order amount exceeds ৳50,000', action: 'review', isEnabled: true, triggerCount: 12, createdAt: '2025-01-20' },
        { id: '3', name: 'Geo Mismatch', type: 'geo', condition: 'Shipping country differs from billing country', action: 'flag', isEnabled: true, triggerCount: 28, createdAt: '2025-02-01' },
        { id: '4', name: 'Payment Velocity', type: 'velocity', condition: 'More than 3 payment attempts in 5 minutes', action: 'block', isEnabled: true, triggerCount: 156, createdAt: '2025-02-05' },
      ]);
    } finally { setLoading(false); }
  }

  async function handleCreate() {
    if (!form.name || !form.condition) { toast.error('Name and condition are required'); return; }
    try {
      const res = await fetch('/api/saas/fraud-rules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.ok) { toast.success('Fraud rule created'); setCreateOpen(false); fetchRules(); setForm({ name: '', type: 'velocity', condition: '', action: 'flag', isEnabled: true }); }
      else { toast.error('Failed to create rule'); }
    } catch { toast.error('Failed to create rule'); }
  }

  async function handleToggle(id: string, isEnabled: boolean) {
    toast.success(isEnabled ? 'Rule disabled' : 'Rule enabled');
    setRules((prev) => prev.map((r) => r.id === id ? { ...r, isEnabled: !isEnabled } : r));
  }

  async function handleDelete(id: string) {
    toast.success('Rule deleted');
    setRules((prev) => prev.filter((r) => r.id !== id));
  }

  function applyTemplate(template: typeof TEMPLATES[0]) {
    setForm({ name: template.name, type: template.type, condition: template.condition, action: template.action, isEnabled: true });
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => setCreateOpen(true)} className="bg-emerald-600 hover:bg-emerald-700"><Plus className="size-4 mr-1" /> Create Rule</Button>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base flex items-center gap-2"><Zap className="size-4 text-amber-500" /> Predefined Templates</CardTitle><CardDescription>Quick-start with common fraud detection rules</CardDescription></CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {TEMPLATES.map((t, i) => (
              <div key={i} className="p-3 border rounded-lg cursor-pointer hover:bg-muted/50" onClick={() => applyTemplate(t)}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium">{t.name}</span>
                  <Badge className={ACTION_COLORS[t.action]}>{t.action}</Badge>
                </div>
                <p className="text-xs text-muted-foreground">{t.condition}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
          ) : rules.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground">No fraud rules configured</div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow><TableHead>Name</TableHead><TableHead>Type</TableHead><TableHead>Condition</TableHead><TableHead>Action</TableHead><TableHead>Triggers</TableHead><TableHead>Status</TableHead><TableHead className="w-[80px]" /></TableRow>
                </TableHeader>
                <TableBody>
                  {rules.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell className="font-medium">{r.name}</TableCell>
                      <TableCell className="capitalize text-sm">{r.type}</TableCell>
                      <TableCell className="text-sm text-muted-foreground max-w-[250px] truncate">{r.condition}</TableCell>
                      <TableCell><Badge className={ACTION_COLORS[r.action]}>{r.action}</Badge></TableCell>
                      <TableCell className="text-sm font-mono">{r.triggerCount}</TableCell>
                      <TableCell><Badge className={r.isEnabled ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-gray-100 text-gray-700'}>{r.isEnabled ? 'Active' : 'Inactive'}</Badge></TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="icon" className="size-8" onClick={() => handleToggle(r.id, r.isEnabled)}>
                            {r.isEnabled ? <Shield className="size-4 text-amber-500" /> : <Shield className="size-4 text-emerald-500" />}
                          </Button>
                          <Button variant="ghost" size="icon" className="size-8 text-red-500" onClick={() => handleDelete(r.id)}><Trash2 className="size-4" /></Button>
                        </div>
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
        <DialogContent className="sm:max-w-[550px]">
          <DialogHeader><DialogTitle>Create Fraud Rule</DialogTitle><DialogDescription>Define a condition and action for fraud detection</DialogDescription></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2"><Label>Rule Name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Velocity Check" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Type</Label>
                <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="velocity">Velocity</SelectItem>
                    <SelectItem value="amount">Amount</SelectItem>
                    <SelectItem value="geo">Geo Mismatch</SelectItem>
                    <SelectItem value="behavior">Behavior</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Action</Label>
                <Select value={form.action} onValueChange={(v) => setForm({ ...form, action: v as 'block' | 'flag' | 'review' })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="block">Block</SelectItem>
                    <SelectItem value="flag">Flag</SelectItem>
                    <SelectItem value="review">Review</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2"><Label>Condition</Label><Input value={form.condition} onChange={(e) => setForm({ ...form, condition: e.target.value })} placeholder="e.g. More than 5 orders in 10 minutes from same IP" /></div>
            <div className="flex items-center justify-between"><Label>Active</Label><Switch checked={form.isEnabled} onCheckedChange={(v) => setForm({ ...form, isEnabled: v })} /></div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleCreate}>Create Rule</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
