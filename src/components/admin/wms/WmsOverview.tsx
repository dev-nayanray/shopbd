'use client';

import { Warehouse, ArrowRightLeft, ClipboardList, PackageCheck, Users, TrendingUp } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import type { BinLocation, StockTransfer, PickList, PackOrder } from './types';

export function WmsOverview() {
  const [loading, setLoading] = useState(true);
  const [bins, setBins] = useState<BinLocation[]>([]);
  const [transfers, setTransfers] = useState<StockTransfer[]>([]);
  const [pickLists, setPickLists] = useState<PickList[]>([]);
  const [packOrders, setPackOrders] = useState<PackOrder[]>([]);

  useEffect(() => { fetchAll(); }, []);

  async function fetchAll() {
    setLoading(true);
    try {
      const [binRes, transRes, pickRes, packRes] = await Promise.allSettled([
        fetch('/api/wms/bin-locations?limit=100'),
        fetch('/api/wms/stock-transfers?limit=100'),
        fetch('/api/wms/pick-lists?limit=100'),
        fetch('/api/wms/pack-orders?limit=100'),
      ]);
      if (binRes.status === 'fulfilled' && binRes.value.ok) { const j = await binRes.value.json(); setBins(j.bins || j.data || []); }
      if (transRes.status === 'fulfilled' && transRes.value.ok) { const j = await transRes.value.json(); setTransfers(j.transfers || j.data || []); }
      if (pickRes.status === 'fulfilled' && pickRes.value.ok) { const j = await pickRes.value.json(); setPickLists(j.pickLists || j.data || []); }
      if (packRes.status === 'fulfilled' && packRes.value.ok) { const j = await packRes.value.json(); setPackOrders(j.packOrders || j.data || []); }
    } catch { /* silent */ }
    finally { setLoading(false); }
  }

  if (loading) return <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-28" />)}</div>;

  const activeBins = bins.filter(b => b.isActive);
  const utilization = bins.length > 0 ? Math.round(bins.reduce((s, b) => s + (b.capacity > 0 ? (b.currentQty / b.capacity) * 100 : 0), 0) / bins.length) : 0;
  const pendingTransfers = transfers.filter(t => t.status === 'pending').length;
  const activePicks = pickLists.filter(p => p.status === 'in_progress').length;
  const pendingPacks = packOrders.filter(p => p.status === 'pending').length;
  const completedPicks = pickLists.filter(p => p.status === 'completed').length;
  const completedPacks = packOrders.filter(p => p.status === 'shipped').length;

  const stats = [
    { label: 'Bin Locations', value: activeBins.length, icon: Warehouse, color: 'text-emerald-600', sub: `${utilization}% avg utilization` },
    { label: 'Pending Transfers', value: pendingTransfers, icon: ArrowRightLeft, color: 'text-blue-600', sub: `${transfers.length} total` },
    { label: 'Pick Rate', value: `${completedPicks}/${pickLists.length}`, icon: ClipboardList, color: 'text-amber-600', sub: `${activePicks} in progress` },
    { label: 'Pack Rate', value: `${completedPacks}/${packOrders.length}`, icon: PackageCheck, color: 'text-purple-600', sub: `${pendingPacks} pending` },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(s => (
          <Card key={s.label}>
            <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">{s.label}</CardTitle></CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <s.icon className={`size-5 ${s.color}`} />
                <span className="text-2xl font-bold">{s.value}</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">{s.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Warehouse className="size-4" />Zone Distribution</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {['receiving', 'storage', 'packing', 'shipping'].map(zone => {
              const count = activeBins.filter(b => b.zone === zone).length;
              const pct = activeBins.length > 0 ? Math.round((count / activeBins.length) * 100) : 0;
              return (
                <div key={zone} className="flex items-center gap-3">
                  <span className="text-sm capitalize w-20">{zone}</span>
                  <div className="flex-1 bg-muted rounded-full h-2"><div className="bg-emerald-500 h-2 rounded-full" style={{ width: `${pct}%` }} /></div>
                  <span className="text-sm font-medium w-12 text-right">{count}</span>
                </div>
              );
            })}
            {activeBins.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">No bins configured</p>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><TrendingUp className="size-4" />Recent Transfers</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {transfers.slice(0, 5).map(t => (
              <div key={t.id} className="flex items-center justify-between p-2 rounded-lg border">
                <div>
                  <p className="text-sm font-medium">{t.transferNumber}</p>
                  <p className="text-xs text-muted-foreground">{t.status.replace('_', ' ')}</p>
                </div>
                <span className="text-xs text-muted-foreground">{new Date(t.createdAt).toLocaleDateString()}</span>
              </div>
            ))}
            {transfers.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">No transfers</p>}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base flex items-center gap-2"><Users className="size-4" />Quick Stats</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div><p className="text-2xl font-bold text-emerald-600">{bins.reduce((s, b) => s + b.currentQty, 0)}</p><p className="text-xs text-muted-foreground">Total Items in Bins</p></div>
            <div><p className="text-2xl font-bold text-blue-600">{transfers.filter(t => t.status === 'in_transit').length}</p><p className="text-xs text-muted-foreground">In Transit</p></div>
            <div><p className="text-2xl font-bold text-amber-600">{pickLists.filter(p => p.priority === 'urgent').length}</p><p className="text-xs text-muted-foreground">Urgent Picks</p></div>
            <div><p className="text-2xl font-bold text-purple-600">{packOrders.filter(p => p.status === 'packing').length}</p><p className="text-xs text-muted-foreground">Currently Packing</p></div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
