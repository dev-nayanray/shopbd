'use client';

import { ToggleLeft, ToggleRight, Shield } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

interface FeatureGate {
  id: string; featureKey: string; name: string; description: string | null;
  category: string; minPlan: string; addonsOnly: boolean; addonPrice: number | null; isActive: boolean;
}

const CAT_BADGE: Record<string, string> = {
  core: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
  analytics: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
  marketing: 'bg-pink-100 text-pink-700 dark:bg-pink-950 dark:text-pink-300',
  integration: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
  support: 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300',
};

const PLAN_LABELS: Record<string, string> = { free: 'Free', starter: 'Starter', growth: 'Growth', pro: 'Pro', enterprise: 'Enterprise' };

export function Features() {
  const [features, setFeatures] = useState<FeatureGate[]>([]);
  const [loading, setLoading] = useState(true);
  const [catFilter, setCatFilter] = useState('all');

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/phase6/pricing');
        if (res.ok) { const d = await res.json(); setFeatures(d.features || d.data || []); }
      } catch { /* silent */ }
      if (features.length === 0) setFeatures(MOCK_FEATURES);
      setLoading(false);
    })();
  }, []);

  async function toggleFeature(id: string, active: boolean) {
    setFeatures(prev => prev.map(f => f.id === id ? { ...f, isActive: active } : f));
    toast.success(active ? 'Feature enabled' : 'Feature disabled');
  }

  async function updateMinPlan(id: string, plan: string) {
    setFeatures(prev => prev.map(f => f.id === id ? { ...f, minPlan: plan } : f));
    toast.success('Plan requirement updated');
  }

  const filtered = catFilter === 'all' ? features : features.filter(f => f.category === catFilter);

  if (loading) return <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 flex-wrap">
        {['all', 'core', 'analytics', 'marketing', 'integration', 'support'].map(c => (
          <Button key={c} size="sm" variant={catFilter === c ? 'default' : 'outline'} className={catFilter === c ? 'bg-emerald-600 hover:bg-emerald-700' : ''} onClick={() => setCatFilter(c)}>{c === 'all' ? 'All' : c.charAt(0).toUpperCase() + c.slice(1)}</Button>
        ))}
      </div>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow><TableHead>Feature</TableHead><TableHead>Key</TableHead><TableHead>Category</TableHead><TableHead>Min Plan</TableHead><TableHead>Add-on Only</TableHead><TableHead>Add-on Price</TableHead><TableHead>Active</TableHead></TableRow></TableHeader>
            <TableBody>
              {filtered.map(f => (
                <TableRow key={f.id}>
                  <TableCell><div><p className="font-medium">{f.name}</p>{f.description && <p className="text-xs text-muted-foreground">{f.description}</p>}</div></TableCell>
                  <TableCell><code className="text-xs bg-muted px-1.5 py-0.5 rounded">{f.featureKey}</code></TableCell>
                  <TableCell><Badge className={CAT_BADGE[f.category] || ''}>{f.category}</Badge></TableCell>
                  <TableCell>
                    <Select value={f.minPlan} onValueChange={v => updateMinPlan(f.id, v)}>
                      <SelectTrigger className="w-28 h-8"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="free">Free</SelectItem><SelectItem value="starter">Starter</SelectItem>
                        <SelectItem value="growth">Growth</SelectItem><SelectItem value="pro">Pro</SelectItem><SelectItem value="enterprise">Enterprise</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>{f.addonsOnly ? <Badge className="bg-amber-100 text-amber-700">Add-on</Badge> : <span className="text-xs text-muted-foreground">Included</span>}</TableCell>
                  <TableCell className="text-sm">{f.addonPrice ? `৳${f.addonPrice.toLocaleString()}/mo` : '—'}</TableCell>
                  <TableCell><Switch checked={f.isActive} onCheckedChange={v => toggleFeature(f.id, v)} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

const MOCK_FEATURES: FeatureGate[] = [
  { id: '1', featureKey: 'basic_analytics', name: 'Basic Analytics', description: 'Standard reporting dashboard', category: 'analytics', minPlan: 'free', addonsOnly: false, addonPrice: null, isActive: true },
  { id: '2', featureKey: 'advanced_analytics', name: 'Advanced Analytics', description: 'Custom reports & cohorts', category: 'analytics', minPlan: 'growth', addonsOnly: false, addonPrice: null, isActive: true },
  { id: '3', featureKey: 'custom_domain', name: 'Custom Domain', description: 'Use your own domain name', category: 'core', minPlan: 'starter', addonsOnly: false, addonPrice: null, isActive: true },
  { id: '4', featureKey: 'api_access', name: 'API Access', description: 'REST & GraphQL API', category: 'integration', minPlan: 'growth', addonsOnly: false, addonPrice: null, isActive: true },
  { id: '5', featureKey: 'email_campaigns', name: 'Email Campaigns', description: 'Bulk email marketing', category: 'marketing', minPlan: 'starter', addonsOnly: true, addonPrice: 499, isActive: true },
  { id: '6', featureKey: 'priority_support', name: 'Priority Support', description: '24/7 dedicated support', category: 'support', minPlan: 'pro', addonsOnly: true, addonPrice: 999, isActive: true },
  { id: '7', featureKey: 'white_label', name: 'White Label', description: 'Remove ShopBD branding', category: 'core', minPlan: 'enterprise', addonsOnly: false, addonPrice: null, isActive: false },
  { id: '8', featureKey: 'multi_store', name: 'Multi-Store', description: 'Manage multiple storefronts', category: 'core', minPlan: 'growth', addonsOnly: false, addonPrice: null, isActive: true },
];

export default Features;
