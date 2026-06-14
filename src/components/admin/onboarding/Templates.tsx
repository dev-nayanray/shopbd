'use client';

import { Layout, Palette, ShoppingBag, Sparkles, Check } from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

interface Template {
  id: string; name: string; description: string; category: string;
  features: string[]; preview: string; popular: boolean;
}

const TEMPLATES: Template[] = [
  { id: 'fashion', name: 'Fashion Store', description: 'Beautiful fashion & apparel storefront with lookbook, size guides, and wishlist.', category: 'Fashion', features: ['Lookbook Gallery', 'Size Guide', 'Color Swatches', 'Wishlist', 'Quick View'], preview: '👗', popular: true },
  { id: 'electronics', name: 'Electronics Hub', description: 'Tech & electronics store with comparison, specs, and review highlights.', category: 'Electronics', features: ['Product Compare', 'Spec Tables', 'Review Highlights', 'Bundle Deals', 'Warranty Info'], preview: '💻', popular: false },
  { id: 'grocery', name: 'Grocery Market', description: 'Fresh grocery & essentials with subscription, quick reorder, and delivery slots.', category: 'Grocery', features: ['Subscription Boxes', 'Quick Reorder', 'Delivery Slots', 'Fresh Badges', 'Bulk Pricing'], preview: '🛒', popular: true },
  { id: 'multi-vendor', name: 'Multi-Vendor Mall', description: 'Multi-seller marketplace with vendor pages, commissions, and storefronts.', category: 'Marketplace', features: ['Vendor Pages', 'Commission System', 'Storefront Builder', 'Vendor Dashboard', 'Rating System'], preview: '🏪', popular: true },
  { id: 'minimal', name: 'Minimal Shop', description: 'Clean, minimal design focused on products with fast performance.', category: 'General', features: ['Fast Loading', 'Clean Layout', 'Mobile First', 'SEO Optimized', 'Accessible'], preview: '✨', popular: false },
  { id: 'luxury', name: 'Luxury Boutique', description: 'Premium luxury brand experience with elegance and sophistication.', category: 'Luxury', features: ['Premium Typography', 'Full-Screen Images', 'Parallax Effects', 'Gift Wrapping', 'Concierge Support'], preview: '💎', popular: false },
];

export function Templates() {
  const [selected, setSelected] = useState<Template | null>(null);
  const [applying, setApplying] = useState(false);

  async function applyTemplate(id: string) {
    setApplying(true);
    try {
      await fetch('/api/phase6/onboarding', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ templateId: id, action: 'apply_template' }),
      });
      toast.success('Template applied!');
    } catch { toast.error('Failed to apply template'); }
    setApplying(false);
    setSelected(null);
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">Choose a template to get started quickly. You can customize everything later.</p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {TEMPLATES.map(tpl => (
          <Card key={tpl.id} className="relative cursor-pointer hover:shadow-md transition-shadow" onClick={() => setSelected(tpl)}>
            {tpl.popular && <Badge className="absolute top-3 right-3 bg-emerald-600 text-white">Popular</Badge>}
            <CardHeader className="pb-2">
              <div className="flex items-start gap-3">
                <span className="text-3xl">{tpl.preview}</span>
                <div><CardTitle className="text-sm">{tpl.name}</CardTitle><CardDescription className="text-xs">{tpl.description}</CardDescription></div>
              </div>
            </CardHeader>
            <CardContent>
              <Badge variant="outline" className="mb-2">{tpl.category}</Badge>
              <div className="space-y-1">
                {tpl.features.slice(0, 4).map((f, i) => (
                  <div key={i} className="flex items-center gap-1.5 text-xs"><Check className="size-3 text-emerald-500" /><span>{f}</span></div>
                ))}
                {tpl.features.length > 4 && <p className="text-xs text-muted-foreground">+{tpl.features.length - 4} more</p>}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>{selected?.name} Preview</DialogTitle></DialogHeader>
          {selected && (
            <div className="space-y-4">
              <div className="text-center p-8 rounded-lg bg-muted/50"><span className="text-5xl">{selected.preview}</span><p className="mt-2 text-sm text-muted-foreground">{selected.description}</p></div>
              <div><p className="text-sm font-medium mb-2">Included Features:</p><div className="grid grid-cols-2 gap-1">{selected.features.map((f, i) => <div key={i} className="flex items-center gap-1.5 text-sm"><Check className="size-3.5 text-emerald-500" />{f}</div>)}</div></div>
              <Button className="w-full bg-emerald-600 hover:bg-emerald-700" disabled={applying} onClick={() => applyTemplate(selected.id)}>{applying ? 'Applying...' : 'Apply This Template'}</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default Templates;
