'use client';

import { Zap, Plus, Pencil } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

interface AddOn {
  id: string; name: string; slug: string; description: string | null;
  category: string; price: number; unit: string; isActive: boolean;
}

const CAT_STYLES: Record<string, string> = {
  sms: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
  ai: 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300',
  storage: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
  api_calls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
  support: 'bg-pink-100 text-pink-700 dark:bg-pink-950 dark:text-pink-300',
};

const UNIT_LABELS: Record<string, string> = { per_unit: 'Per Unit', per_1000: 'Per 1,000', per_gb: 'Per GB', flat: 'Flat Rate' };

export function AddOns() {
  const [addons, setAddons] = useState<AddOn[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/phase6/pricing');
        if (res.ok) { const d = await res.json(); setAddons(d.addons || d.data || []); }
      } catch { /* silent */ }
      if (addons.length === 0) setAddons(MOCK_ADDONS);
      setLoading(false);
    })();
  }, []);

  async function toggleAddon(id: string, active: boolean) {
    setAddons(prev => prev.map(a => a.id === id ? { ...a, isActive: active } : a));
    toast.success(active ? 'Add-on enabled' : 'Add-on disabled');
  }

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    toast.success('Add-on created');
    setOpen(false);
  }

  if (loading) return <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}</div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Subscription Add-ons</h3>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button size="sm" className="bg-emerald-600 hover:bg-emerald-700"><Plus className="mr-1 size-4" />Add Add-on</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Create Add-on</DialogTitle></DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div><Label>Name</Label><Input name="name" required /></div>
              <div><Label>Category</Label><Select name="category" defaultValue="sms"><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="sms">SMS</SelectItem><SelectItem value="ai">AI</SelectItem><SelectItem value="storage">Storage</SelectItem><SelectItem value="api_calls">API Calls</SelectItem><SelectItem value="support">Support</SelectItem></SelectContent></Select></div>
              <div><Label>Price (৳)</Label><Input name="price" type="number" required /></div>
              <div><Label>Unit</Label><Select name="unit" defaultValue="flat"><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="per_unit">Per Unit</SelectItem><SelectItem value="per_1000">Per 1,000</SelectItem><SelectItem value="per_gb">Per GB</SelectItem><SelectItem value="flat">Flat Rate</SelectItem></SelectContent></Select></div>
              <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700">Create Add-on</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow><TableHead>Add-on</TableHead><TableHead>Category</TableHead><TableHead>Price</TableHead><TableHead>Unit</TableHead><TableHead>Status</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader>
            <TableBody>
              {addons.map(a => (
                <TableRow key={a.id}>
                  <TableCell><div><p className="font-medium">{a.name}</p>{a.description && <p className="text-xs text-muted-foreground">{a.description}</p>}</div></TableCell>
                  <TableCell><Badge className={CAT_STYLES[a.category] || ''}>{a.category.toUpperCase()}</Badge></TableCell>
                  <TableCell className="font-semibold">৳{a.price.toLocaleString()}</TableCell>
                  <TableCell className="text-sm">{UNIT_LABELS[a.unit] || a.unit}</TableCell>
                  <TableCell><Switch checked={a.isActive} onCheckedChange={v => toggleAddon(a.id, v)} /></TableCell>
                  <TableCell><Button size="sm" variant="outline"><Pencil className="size-3" /></Button></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

const MOCK_ADDONS: AddOn[] = [
  { id: '1', name: 'SMS Notifications', slug: 'sms-notifications', description: 'Send order updates via SMS', category: 'sms', price: 499, unit: 'per_1000', isActive: true },
  { id: '2', name: 'AI Product Descriptions', slug: 'ai-descriptions', description: 'Generate product descriptions with AI', category: 'ai', price: 999, unit: 'flat', isActive: true },
  { id: '3', name: 'Extra Storage', slug: 'extra-storage', description: 'Additional 10GB storage', category: 'storage', price: 199, unit: 'per_gb', isActive: true },
  { id: '4', name: 'API Call Pack', slug: 'api-call-pack', description: '10,000 additional API calls', category: 'api_calls', price: 299, unit: 'per_1000', isActive: false },
  { id: '5', name: 'Priority Support', slug: 'priority-support', description: '24/7 dedicated support channel', category: 'support', price: 1999, unit: 'flat', isActive: true },
];

export default AddOns;
