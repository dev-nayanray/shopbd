'use client';

import { Link2, Plus, Search, Hash, Factory, FileCheck, Truck, PackageCheck } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { STEP_COLORS } from './types';
import type { SupplyChainStep } from './types';

export function SupplyChain() {
  const [chain, setChain] = useState<SupplyChainStep[]>([]);
  const [loading, setLoading] = useState(true);
  const [productId, setProductId] = useState('');
  const [showDialog, setShowDialog] = useState(false);

  const fetchChain = async (pid?: string) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (pid || productId) params.set('productId', pid || productId);
      const res = await fetch(`/api/blockchain/supply-chain?${params}`);
      const data = await res.json();
      setChain(data.chain || data.data || []);
    } catch { toast.error('Failed to fetch supply chain'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchChain(); }, []);

  const handleAddStep = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    try {
      const res = await fetch('/api/blockchain/supply-chain', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: form.get('productId'), step: form.get('step'),
          location: form.get('location') || undefined, verifiedBy: form.get('verifiedBy') || undefined,
          data: form.get('data') || undefined,
        }),
      });
      if (res.ok) { toast.success('Step added'); setShowDialog(false); fetchChain(form.get('productId') as string); }
      else toast.error('Failed to add step');
    } catch { toast.error('Failed to add step'); }
  };

  const getStepIcon = (step: string) => {
    const icons: Record<string, React.ElementType> = { raw_material: Factory, manufacturing: Factory, quality_check: FileCheck, shipping: Truck, delivery: PackageCheck };
    return icons[step] || Link2;
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex gap-2">
          <Input placeholder="Enter Product ID" value={productId} onChange={e => setProductId(e.target.value)} className="w-[200px]" />
          <Button variant="outline" size="sm" onClick={() => fetchChain()}><Search className="mr-1 size-3.5" />Search</Button>
        </div>
        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogTrigger asChild><Button size="sm"><Plus className="mr-1 size-3.5" />Add Step</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Add Supply Chain Step</DialogTitle></DialogHeader>
            <form onSubmit={handleAddStep} className="space-y-4">
              <div><Label>Product ID *</Label><Input name="productId" required /></div>
              <div><Label>Step *</Label><Select name="step"><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger><SelectContent><SelectItem value="raw_material">Raw Material</SelectItem><SelectItem value="manufacturing">Manufacturing</SelectItem><SelectItem value="quality_check">Quality Check</SelectItem><SelectItem value="shipping">Shipping</SelectItem><SelectItem value="delivery">Delivery</SelectItem></SelectContent></Select></div>
              <div><Label>Location</Label><Input name="location" placeholder="e.g. Dhaka" /></div>
              <div><Label>Verified By</Label><Input name="verifiedBy" placeholder="e.g. SGS" /></div>
              <div><Label>Data (JSON)</Label><Textarea name="data" placeholder='{"temp": "4°C"}' rows={3} /></div>
              <Button type="submit" className="w-full"><Link2 className="mr-1 size-4" />Add to Chain</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? <div className="space-y-2">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20 w-full" />)}</div>
      : chain.length === 0 ? <Card><CardContent className="p-8 text-center text-muted-foreground"><Link2 className="mx-auto mb-2 size-8 opacity-50" /><p>No supply chain data. Enter a product ID or add a step!</p></CardContent></Card>
      : (
        <div className="space-y-0">
          {chain.map((step, idx) => {
            const StepIcon = getStepIcon(step.step);
            return (
              <div key={step.id} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div className={`flex size-10 items-center justify-center rounded-full ${STEP_COLORS[step.step] || 'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-300'}`}>
                    <StepIcon className="size-4" />
                  </div>
                  {idx < chain.length - 1 && <div className="w-0.5 h-8 bg-border" />}
                </div>
                <Card className="flex-1 mb-3">
                  <CardContent className="p-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-semibold text-sm capitalize">{step.step.replace('_', ' ')}</h4>
                        <div className="flex gap-3 mt-1 text-xs text-muted-foreground">
                          {step.location && <span>📍 {step.location}</span>}
                          {step.verifiedBy && <span>✓ {step.verifiedBy}</span>}
                          <span>{new Date(step.timestamp).toLocaleString()}</span>
                        </div>
                        {step.hash && <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground font-mono"><Hash className="size-3" />{step.hash.substring(0, 16)}...</div>}
                      </div>
                      <Badge variant="secondary" className="text-xs">Step {idx + 1}</Badge>
                    </div>
                  </CardContent>
                </Card>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
