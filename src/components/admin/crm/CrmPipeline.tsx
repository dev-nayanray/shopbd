'use client';

import {
  Plus, DollarSign, User,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { formatCurrency, STAGE_LABELS, STAGE_COLORS } from './types';
import type { CrmDeal, CrmContact } from './types';

const PIPELINE_STAGES = ['qualification', 'needs_analysis', 'proposal', 'negotiation', 'closed_won', 'closed_lost'];

export function CrmPipeline() {
  const [deals, setDeals] = useState<CrmDeal[]>([]);
  const [contacts, setContacts] = useState<CrmContact[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({ contactId: '', title: '', value: 0, stage: 'qualification', probability: 20, expectedCloseDate: '' });

  useEffect(() => { fetchData(); }, []);

  async function fetchData() {
    setLoading(true);
    try {
      const [dealsRes, contactsRes] = await Promise.allSettled([
        fetch('/api/crm/deals?limit=100'),
        fetch('/api/crm/contacts?limit=100'),
      ]);
      if (dealsRes.status === 'fulfilled' && dealsRes.value.ok) {
        const json = await dealsRes.value.json();
        setDeals(json.deals || json.data || []);
      }
      if (contactsRes.status === 'fulfilled' && contactsRes.value.ok) {
        const json = await contactsRes.value.json();
        setContacts(json.contacts || json.data || []);
      }
    } catch { console.error('Failed to fetch pipeline'); }
    finally { setLoading(false); }
  }

  async function handleCreate() {
    if (!form.title || !form.contactId) { toast.error('Title and contact required'); return; }
    try {
      const res = await fetch('/api/crm/deals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.ok) { toast.success('Deal created'); setCreateOpen(false); fetchData(); }
    } catch { toast.error('Failed to create deal'); }
  }

  async function handleStageChange(dealId: string, newStage: string) {
    try {
      const res = await fetch(`/api/crm/deals/${dealId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stage: newStage }),
      });
      if (res.ok) { toast.success('Deal stage updated'); fetchData(); }
    } catch { toast.error('Failed to update stage'); }
  }

  const dealsByStage = PIPELINE_STAGES.map((stage) => ({
    stage,
    deals: deals.filter((d) => d.stage === stage),
    totalValue: deals.filter((d) => d.stage === stage).reduce((sum, d) => sum + d.value, 0),
  }));

  if (loading) return <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-60" />)}</div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Sales Pipeline</h2>
        <Button onClick={() => setCreateOpen(true)} className="bg-emerald-600 hover:bg-emerald-700"><Plus className="size-4 mr-1" /> New Deal</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {dealsByStage.map(({ stage, deals: stageDeals, totalValue }) => (
          <div key={stage} className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <Badge className={STAGE_COLORS[stage] || ''}>{STAGE_LABELS[stage] || stage}</Badge>
              <span className="text-xs text-muted-foreground">{stageDeals.length}</span>
            </div>
            <p className="text-xs text-muted-foreground px-1">{formatCurrency(totalValue)}</p>
            <div className="space-y-2 max-h-[60vh] overflow-y-auto">
              {stageDeals.map((deal) => (
                <Card key={deal.id} className="hover:border-emerald-300 transition-colors">
                  <CardContent className="p-3 space-y-2">
                    <p className="text-sm font-medium">{deal.title}</p>
                    <p className="text-lg font-bold text-emerald-600">{formatCurrency(deal.value)}</p>
                    {deal.contact && (
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <User className="size-3" />{deal.contact.firstName} {deal.contact.lastName}
                      </div>
                    )}
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">{deal.probability}%</span>
                      <Select value={deal.stage} onValueChange={(v) => handleStageChange(deal.id, v)}>
                        <SelectTrigger className="h-6 w-6 p-0 border-0"><DollarSign className="size-3" /></SelectTrigger>
                        <SelectContent>
                          {PIPELINE_STAGES.map((s) => <SelectItem key={s} value={s}>{STAGE_LABELS[s]}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {stageDeals.length === 0 && (
                <div className="p-4 text-center text-xs text-muted-foreground border border-dashed rounded-lg">No deals</div>
              )}
            </div>
          </div>
        ))}
      </div>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader><DialogTitle>Create Deal</DialogTitle><DialogDescription>Add a new deal to the pipeline</DialogDescription></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2"><Label>Title</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Enterprise License Deal" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Value (৳)</Label><Input type="number" value={form.value} onChange={(e) => setForm({ ...form, value: parseFloat(e.target.value) || 0 })} /></div>
              <div className="space-y-2"><Label>Probability (%)</Label><Input type="number" value={form.probability} onChange={(e) => setForm({ ...form, probability: parseInt(e.target.value) || 0 })} /></div>
            </div>
            <div className="space-y-2"><Label>Contact</Label>
              <Select value={form.contactId} onValueChange={(v) => setForm({ ...form, contactId: v })}>
                <SelectTrigger><SelectValue placeholder="Select contact" /></SelectTrigger>
                <SelectContent>
                  {contacts.map((c) => <SelectItem key={c.id} value={c.id}>{c.firstName} {c.lastName} ({c.email})</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Stage</Label>
                <Select value={form.stage} onValueChange={(v) => setForm({ ...form, stage: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {PIPELINE_STAGES.map((s) => <SelectItem key={s} value={s}>{STAGE_LABELS[s]}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2"><Label>Expected Close</Label><Input type="date" value={form.expectedCloseDate} onChange={(e) => setForm({ ...form, expectedCloseDate: e.target.value })} /></div>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleCreate}>Create Deal</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
