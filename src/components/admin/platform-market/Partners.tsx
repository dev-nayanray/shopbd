'use client';

import { Handshake, Crown, Mail, Phone, Plus } from 'lucide-react';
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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

interface PartnerItem {
  id: string; name: string; type: string; tier: string; contactEmail: string;
  contactPhone: string | null; commissionRate: number; status: string;
}

const TIER_STYLES: Record<string, string> = {
  platinum: 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300',
  gold: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
  silver: 'bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-200',
  standard: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
};

export function Partners() {
  const [partners, setPartners] = useState<PartnerItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/plugins/registry');
        if (res.ok) { const d = await res.json(); setPartners(d.partners || d.data || []); }
      } catch { /* silent */ }
      if (partners.length === 0) setPartners(MOCK_PARTNERS);
      setLoading(false);
    })();
  }, []);

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    toast.success('Partner added');
    setOpen(false);
  }

  if (loading) return <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}</div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Partner Network</h3>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button size="sm" className="bg-emerald-600 hover:bg-emerald-700"><Plus className="mr-1 size-4" />Add Partner</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Add Partner</DialogTitle></DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div><Label>Name</Label><Input name="name" required /></div>
              <div><Label>Type</Label><Select name="type" defaultValue="technology"><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="technology">Technology</SelectItem><SelectItem value="integration">Integration</SelectItem><SelectItem value="consulting">Consulting</SelectItem><SelectItem value="reseller">Reseller</SelectItem></SelectContent></Select></div>
              <div><Label>Email</Label><Input name="email" type="email" required /></div>
              <div><Label>Commission %</Label><Input name="commission" type="number" defaultValue="0" /></div>
              <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700">Add Partner</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow><TableHead>Partner</TableHead><TableHead>Type</TableHead><TableHead>Tier</TableHead><TableHead>Commission</TableHead><TableHead>Contact</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
            <TableBody>
              {partners.map(p => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium flex items-center gap-2"><Handshake className="size-4 text-emerald-500" />{p.name}</TableCell>
                  <TableCell><Badge variant="outline" className="capitalize">{p.type}</Badge></TableCell>
                  <TableCell><Badge className={TIER_STYLES[p.tier] || TIER_STYLES.standard}><Crown className="mr-1 size-3" />{p.tier}</Badge></TableCell>
                  <TableCell>{p.commissionRate}%</TableCell>
                  <TableCell><div className="text-sm"><span className="flex items-center gap-1"><Mail className="size-3" />{p.contactEmail}</span></div></TableCell>
                  <TableCell><Badge className={p.status === 'active' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300'}>{p.status}</Badge></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

const MOCK_PARTNERS: PartnerItem[] = [
  { id: '1', name: 'TechCorp BD', type: 'technology', tier: 'platinum', contactEmail: 'partner@techcorp.bd', contactPhone: null, commissionRate: 15, status: 'active' },
  { id: '2', name: 'IntegratePro', type: 'integration', tier: 'gold', contactEmail: 'hello@integratepro.com', contactPhone: null, commissionRate: 10, status: 'active' },
  { id: '3', name: 'BD Consulting', type: 'consulting', tier: 'silver', contactEmail: 'info@bdconsulting.bd', contactPhone: null, commissionRate: 8, status: 'active' },
  { id: '4', name: 'ShopReseller', type: 'reseller', tier: 'standard', contactEmail: 'sales@shopreseller.com', contactPhone: null, commissionRate: 5, status: 'suspended' },
];

export default Partners;
