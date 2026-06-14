'use client';

import { Truck, Package, Clock, TrendingUp, DollarSign } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import type { Supplier, ProcurementRequest } from './types';

export function ScmOverview() {
  const [loading, setLoading] = useState(true);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [procurements, setProcurements] = useState<ProcurementRequest[]>([]);

  useEffect(() => { fetchAll(); }, []);

  async function fetchAll() {
    setLoading(true);
    try {
      const [sRes, pRes] = await Promise.allSettled([
        fetch('/api/scm/suppliers?limit=100'),
        fetch('/api/scm/procurement?limit=100'),
      ]);
      if (sRes.status === 'fulfilled' && sRes.value.ok) { const j = await sRes.value.json(); setSuppliers(j.suppliers || j.data || []); }
      if (pRes.status === 'fulfilled' && pRes.value.ok) { const j = await pRes.value.json(); setProcurements(j.requests || j.data || []); }
    } catch { /* silent */ }
    finally { setLoading(false); }
  }

  if (loading) return <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-28" />)}</div>;

  const activeSuppliers = suppliers.filter(s => s.status === 'active').length;
  const pendingOrders = procurements.filter(p => p.status === 'submitted' || p.status === 'draft').length;
  const totalSpend = procurements.reduce((s, p) => s + p.totalAmount, 0);
  const avgRating = suppliers.length ? (suppliers.reduce((s, sp) => s + sp.rating, 0) / suppliers.length).toFixed(1) : '0';

  const stats = [
    { label: 'Active Suppliers', value: activeSuppliers, icon: Truck, color: 'text-emerald-600', sub: `${suppliers.length} total` },
    { label: 'Pending Orders', value: pendingOrders, icon: Clock, color: 'text-amber-600', sub: `${procurements.length} total` },
    { label: 'Total Spend', value: `৳${(totalSpend / 1000).toFixed(1)}K`, icon: DollarSign, color: 'text-blue-600', sub: 'BDT' },
    { label: 'Avg Rating', value: avgRating, icon: TrendingUp, color: 'text-purple-600', sub: 'out of 5' },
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
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Truck className="size-4" />Supplier Ratings</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {suppliers.slice(0, 5).map(s => (
              <div key={s.id} className="flex items-center justify-between p-3 rounded-lg border">
                <div>
                  <p className="text-sm font-medium">{s.name}</p>
                  <p className="text-xs text-muted-foreground">{s.contactName || 'No contact'}</p>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-sm font-medium">{s.rating.toFixed(1)}</span>
                  <span className="text-xs text-amber-500">★</span>
                </div>
              </div>
            ))}
            {suppliers.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">No suppliers</p>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Package className="size-4" />Recent Procurement</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {procurements.slice(0, 5).map(p => (
              <div key={p.id} className="flex items-center justify-between p-3 rounded-lg border">
                <div>
                  <p className="text-sm font-medium capitalize">{p.type.replace('_', ' ')}</p>
                  <p className="text-xs text-muted-foreground">{p.status} · {p.priority}</p>
                </div>
                <span className="text-sm font-semibold">৳{p.totalAmount.toLocaleString()}</span>
              </div>
            ))}
            {procurements.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">No procurement requests</p>}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
