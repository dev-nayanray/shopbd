'use client';

import { Puzzle, Star, Download, ExternalLink, Search } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';

interface Extension {
  id: string; name: string; slug: string; description: string; shortDescription: string | null;
  category: string; version: string; price: number; pricingModel: string; rating: number;
  reviewCount: number; installCount: number; featured: boolean; status: string;
}

const CAT_COLORS: Record<string, string> = {
  payment: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
  shipping: 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300',
  marketing: 'bg-pink-100 text-pink-700 dark:bg-pink-950 dark:text-pink-300',
  analytics: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
  integration: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
  theme: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300',
};

export function Extensions() {
  const [extensions, setExtensions] = useState<Extension[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [cat, setCat] = useState('all');

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/plugins/registry');
        if (res.ok) { const d = await res.json(); setExtensions(d.plugins || d.data || []); }
      } catch { /* silent */ }
      if (extensions.length === 0) setExtensions(MOCK_EXT);
      setLoading(false);
    })();
  }, []);

  async function installExt(id: string) {
    try {
      const res = await fetch('/api/plugins/installed', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ extensionId: id }),
      });
      if (res.ok) toast.success('Extension installed!');
      else toast.error('Install failed');
    } catch { toast.error('Install failed'); }
  }

  const filtered = extensions.filter(e => {
    const matchSearch = e.name.toLowerCase().includes(search.toLowerCase()) || e.description.toLowerCase().includes(search.toLowerCase());
    const matchCat = cat === 'all' || e.category === cat;
    return matchSearch && matchCat && e.status === 'active';
  });

  if (loading) return <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-52 w-full" />)}</div>;

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1"><Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" /><Input placeholder="Search extensions..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" /></div>
        <div className="flex gap-2 flex-wrap">
          {['all', 'payment', 'shipping', 'marketing', 'analytics', 'integration', 'theme'].map(c => (
            <Button key={c} size="sm" variant={cat === c ? 'default' : 'outline'} className={cat === c ? 'bg-emerald-600 hover:bg-emerald-700' : ''} onClick={() => setCat(c)}>{c === 'all' ? 'All' : c.charAt(0).toUpperCase() + c.slice(1)}</Button>
          ))}
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map(ext => (
          <Card key={ext.id} className="relative">
            {ext.featured && <Badge className="absolute top-3 right-3 bg-amber-100 text-amber-700">Featured</Badge>}
            <CardHeader className="pb-2">
              <div className="flex items-start gap-3">
                <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-100 dark:bg-emerald-950/30"><Puzzle className="size-5 text-emerald-600" /></div>
                <div className="flex-1 min-w-0"><CardTitle className="text-sm truncate">{ext.name}</CardTitle><CardDescription className="text-xs truncate">{ext.shortDescription || ext.description}</CardDescription></div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-2">
                <Badge className={CAT_COLORS[ext.category] || 'bg-gray-100 text-gray-700'}>{ext.category}</Badge>
                <span className="text-xs text-muted-foreground">v{ext.version}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1"><Star className="size-3.5 fill-amber-400 text-amber-400" /><span className="text-sm font-medium">{ext.rating.toFixed(1)}</span><span className="text-xs text-muted-foreground">({ext.reviewCount})</span></div>
                <span className="text-sm font-semibold">{ext.price === 0 ? 'Free' : `৳${ext.price.toLocaleString()}`}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground flex items-center gap-1"><Download className="size-3" />{ext.installCount} installs</span>
                <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => installExt(ext.id)}>Install</Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

const MOCK_EXT: Extension[] = [
  { id: '1', name: 'bKash Pay', slug: 'bkash-pay', description: 'bKash payment gateway integration', shortDescription: 'Accept bKash payments', category: 'payment', version: '2.1.0', price: 0, pricingModel: 'free', rating: 4.8, reviewCount: 124, installCount: 3420, featured: true, status: 'active' },
  { id: '2', name: 'Pathao Shipping', slug: 'pathao-shipping', description: 'Pathao courier integration', shortDescription: 'Auto Pathao shipping', category: 'shipping', version: '1.5.0', price: 0, pricingModel: 'free', rating: 4.5, reviewCount: 89, installCount: 2100, featured: false, status: 'active' },
  { id: '3', name: 'Email Marketing Pro', slug: 'email-marketing-pro', description: 'Advanced email campaign tool', shortDescription: 'Pro email campaigns', category: 'marketing', version: '3.0.0', price: 999, pricingModel: 'one_time', rating: 4.2, reviewCount: 56, installCount: 890, featured: true, status: 'active' },
  { id: '4', name: 'Analytics Dashboard', slug: 'analytics-dash', description: 'Custom analytics dashboards', shortDescription: 'Custom dashboards', category: 'analytics', version: '1.2.0', price: 499, pricingModel: 'subscription', rating: 4.6, reviewCount: 34, installCount: 560, featured: false, status: 'active' },
  { id: '5', name: 'SSLCommerz Pay', slug: 'sslcommerz', description: 'SSLCommerz payment gateway', shortDescription: 'SSLCommerz gateway', category: 'payment', version: '1.8.0', price: 0, pricingModel: 'free', rating: 4.3, reviewCount: 67, installCount: 1800, featured: false, status: 'active' },
  { id: '6', name: 'Fashion Theme', slug: 'fashion-theme', description: 'Beautiful fashion storefront theme', shortDescription: 'Fashion storefront', category: 'theme', version: '2.0.0', price: 1499, pricingModel: 'one_time', rating: 4.9, reviewCount: 210, installCount: 4500, featured: true, status: 'active' },
];

export default Extensions;
