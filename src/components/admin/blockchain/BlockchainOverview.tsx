'use client';

import { ShieldCheck, CheckCircle2, FileCheck, Link2 } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import type { DigitalCertificate, SupplyChainStep } from './types';

export function BlockchainOverview() {
  const [loading, setLoading] = useState(true);
  const [certificates, setCertificates] = useState<DigitalCertificate[]>([]);
  const [chain, setChain] = useState<SupplyChainStep[]>([]);

  useEffect(() => { fetchAll(); }, []);

  async function fetchAll() {
    setLoading(true);
    try {
      const [cRes, sRes] = await Promise.allSettled([
        fetch('/api/blockchain/certificates?limit=100'),
        fetch('/api/blockchain/supply-chain?limit=100'),
      ]);
      if (cRes.status === 'fulfilled' && cRes.value.ok) { const j = await cRes.value.json(); setCertificates(j.certificates || j.data || []); }
      if (sRes.status === 'fulfilled' && sRes.value.ok) { const j = await sRes.value.json(); setChain(j.chain || j.data || []); }
    } catch { /* silent */ }
    finally { setLoading(false); }
  }

  if (loading) return <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28" />)}</div>;

  const activeCerts = certificates.filter(c => c.status === 'active').length;
  const uniqueProducts = new Set(chain.map(s => s.productId)).size;
  const verifiedSteps = chain.filter(s => s.verifiedBy).length;

  const stats = [
    { label: 'Certificates', value: certificates.length, icon: FileCheck, color: 'text-emerald-600', sub: `${activeCerts} active` },
    { label: 'Active', value: activeCerts, icon: CheckCircle2, color: 'text-blue-600', sub: 'Valid certificates' },
    { label: 'Chain Products', value: uniqueProducts, icon: Link2, color: 'text-amber-600', sub: `${chain.length} steps` },
    { label: 'Verified Steps', value: verifiedSteps, icon: ShieldCheck, color: 'text-purple-600', sub: `${chain.length > 0 ? Math.round((verifiedSteps / chain.length) * 100) : 0}% verified` },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(s => (
          <Card key={s.label}>
            <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">{s.label}</CardTitle></CardHeader>
            <CardContent>
              <div className="flex items-center gap-2"><s.icon className={`size-5 ${s.color}`} /><span className="text-2xl font-bold">{s.value}</span></div>
              <p className="text-xs text-muted-foreground mt-1">{s.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><FileCheck className="size-4" />Certificate Status</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {['active', 'expired', 'revoked'].map(status => {
              const count = certificates.filter(c => c.status === status).length;
              const pct = certificates.length > 0 ? Math.round((count / certificates.length) * 100) : 0;
              const color = status === 'active' ? 'bg-emerald-500' : status === 'expired' ? 'bg-amber-500' : 'bg-red-500';
              return (
                <div key={status} className="flex items-center gap-3">
                  <span className="text-sm capitalize w-16">{status}</span>
                  <div className="flex-1 bg-muted rounded-full h-2"><div className={`${color} h-2 rounded-full`} style={{ width: `${pct}%` }} /></div>
                  <span className="text-sm font-medium w-8 text-right">{count}</span>
                </div>
              );
            })}
            {certificates.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">No certificates</p>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Link2 className="size-4" />Chain Status</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {chain.slice(0, 5).map(step => (
              <div key={step.id} className="flex items-center justify-between p-3 rounded-lg border">
                <div>
                  <p className="text-sm font-semibold capitalize">{step.step.replace('_', ' ')}</p>
                  <p className="text-xs text-muted-foreground">{step.location || 'No location'}</p>
                </div>
                <span className="text-xs text-muted-foreground">{new Date(step.timestamp).toLocaleDateString()}</span>
              </div>
            ))}
            {chain.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">No chain data</p>}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
