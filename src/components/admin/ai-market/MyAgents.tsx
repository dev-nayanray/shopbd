'use client';

import { Plus, Sparkles, Star } from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';

const MY_AGENTS = [
  { id: '1', name: 'Smart Replenisher', category: 'inventory', status: 'active', installs: 45, rating: 4.5 },
  { id: '2', name: 'SEO Optimizer Pro', category: 'seo', status: 'under_review', installs: 0, rating: 0 },
  { id: '3', name: 'Dynamic Pricer', category: 'pricing', status: 'active', installs: 128, rating: 4.8 },
];

export function MyAgents() {
  const [showDialog, setShowDialog] = useState(false);

  const handlePublish = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    try {
      const res = await fetch('/api/ai-marketplace/agents', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.get('name'), description: form.get('description'),
          category: form.get('category'), version: form.get('version') || '1.0.0',
          config: form.get('config') || '{}', skills: form.get('skills') || undefined,
          isPublic: form.get('isPublic') === 'on', price: parseFloat(form.get('price') as string) || 0,
        }),
      });
      if (res.ok) { toast.success('Agent published'); setShowDialog(false); }
      else toast.error('Failed to publish agent');
    } catch { toast.error('Failed to publish agent'); }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">My Published Agents</h3>
        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogTrigger asChild><Button size="sm"><Plus className="mr-1 size-3.5" />Publish Agent</Button></DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle>Publish New Agent</DialogTitle></DialogHeader>
            <form onSubmit={handlePublish} className="space-y-4">
              <div><Label>Agent Name *</Label><Input name="name" placeholder="e.g. Smart Inventory Agent" required /></div>
              <div><Label>Description *</Label><Textarea name="description" placeholder="Describe what your agent does" rows={3} required /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Category *</Label><Select name="category"><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger><SelectContent><SelectItem value="inventory">Inventory</SelectItem><SelectItem value="marketing">Marketing</SelectItem><SelectItem value="pricing">Pricing</SelectItem><SelectItem value="seo">SEO</SelectItem><SelectItem value="support">Support</SelectItem><SelectItem value="sales">Sales</SelectItem><SelectItem value="analytics">Analytics</SelectItem></SelectContent></Select></div>
                <div><Label>Version</Label><Input name="version" placeholder="1.0.0" defaultValue="1.0.0" /></div>
              </div>
              <div><Label>Configuration (JSON)</Label><Textarea name="config" placeholder='{"model": "gpt-4"}' rows={3} className="font-mono text-sm" /></div>
              <div><Label>Skills (JSON, optional)</Label><Textarea name="skills" placeholder='["inventory_tracking"]' rows={2} className="font-mono text-sm" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Price (BDT)</Label><Input name="price" type="number" min="0" step="0.01" defaultValue="0" /></div>
                <div className="flex items-end"><label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" name="isPublic" className="rounded" /><span className="text-sm">Make public</span></label></div>
              </div>
              <Button type="submit" className="w-full"><Sparkles className="mr-1 size-4" />Publish Agent</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow><TableHead>Agent</TableHead><TableHead>Category</TableHead><TableHead>Status</TableHead><TableHead>Installs</TableHead><TableHead>Rating</TableHead></TableRow></TableHeader>
            <TableBody>
              {MY_AGENTS.map(agent => (
                <TableRow key={agent.id}>
                  <TableCell className="font-medium">{agent.name}</TableCell>
                  <TableCell><Badge variant="secondary">{agent.category}</Badge></TableCell>
                  <TableCell><Badge variant={agent.status === 'active' ? 'default' : 'secondary'}>{agent.status.replace('_', ' ')}</Badge></TableCell>
                  <TableCell>{agent.installs}</TableCell>
                  <TableCell className="flex items-center gap-1"><Star className="size-3 text-amber-500" />{agent.rating > 0 ? agent.rating.toFixed(1) : '-'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
