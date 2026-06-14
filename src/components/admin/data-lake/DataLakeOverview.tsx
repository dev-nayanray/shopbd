'use client';

import { Activity, Users, TrendingUp, Zap, HardDrive, ArrowRightLeft } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import type { EventStreamItem, WarehouseQuery, CustomerProfile } from './types';

export function DataLakeOverview() {
  const [loading, setLoading] = useState(true);
  const [events, setEvents] = useState<EventStreamItem[]>([]);
  const [queries, setQueries] = useState<WarehouseQuery[]>([]);
  const [profiles, setProfiles] = useState<CustomerProfile[]>([]);

  useEffect(() => { fetchAll(); }, []);

  async function fetchAll() {
    setLoading(true);
    try {
      const [eRes, qRes, pRes] = await Promise.allSettled([
        fetch('/api/data-lake/events?limit=100'),
        fetch('/api/data-lake/queries?limit=100'),
        fetch('/api/data-lake/cdp?limit=100'),
      ]);
      if (eRes.status === 'fulfilled' && eRes.value.ok) { const j = await eRes.value.json(); setEvents(j.events || j.data || []); }
      if (qRes.status === 'fulfilled' && qRes.value.ok) { const j = await qRes.value.json(); setQueries(j.queries || j.data || []); }
      if (pRes.status === 'fulfilled' && pRes.value.ok) { const j = await pRes.value.json(); setProfiles(j.profiles || j.data || []); }
    } catch { /* silent */ }
    finally { setLoading(false); }
  }

  if (loading) return <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-28" />)}</div>;

  const todayEvents = events.filter(e => new Date(e.timestamp).toDateString() === new Date().toDateString()).length;
  const activePipelines = queries.filter(q => q.status === 'active').length;
  const avgLtv = profiles.length ? Math.round(profiles.reduce((s, p) => s + p.ltv, 0) / profiles.length) : 0;

  const stats = [
    { label: 'Events/Day', value: todayEvents, icon: Activity, color: 'text-emerald-600', sub: `${events.length} total` },
    { label: 'Storage', value: `${(events.length * 0.002).toFixed(1)}MB`, icon: HardDrive, color: 'text-blue-600', sub: 'Estimated' },
    { label: 'Active Pipelines', value: activePipelines, icon: ArrowRightLeft, color: 'text-amber-600', sub: `${queries.length} total` },
    { label: 'CDP Profiles', value: profiles.length, icon: Users, color: 'text-purple-600', sub: `Avg LTV ৳${avgLtv}` },
  ];

  const eventTypes = [...new Set(events.map(e => e.eventType))];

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
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Zap className="size-4" />Event Types</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {eventTypes.slice(0, 8).map(type => {
              const count = events.filter(e => e.eventType === type).length;
              const pct = events.length > 0 ? Math.round((count / events.length) * 100) : 0;
              return (
                <div key={type} className="flex items-center gap-3">
                  <span className="text-sm w-24 truncate">{type.replace('_', ' ')}</span>
                  <div className="flex-1 bg-muted rounded-full h-2"><div className="bg-emerald-500 h-2 rounded-full" style={{ width: `${pct}%` }} /></div>
                  <span className="text-sm font-medium w-12 text-right">{count}</span>
                </div>
              );
            })}
            {eventTypes.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">No events</p>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><TrendingUp className="size-4" />Recent Queries</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {queries.slice(0, 5).map(q => (
              <div key={q.id} className="flex items-center justify-between p-3 rounded-lg border">
                <div><p className="text-sm font-medium">{q.name}</p><code className="text-xs text-muted-foreground truncate block max-w-[200px]">{q.sql.substring(0, 50)}</code></div>
                <span className="text-xs text-muted-foreground">{q.status}</span>
              </div>
            ))}
            {queries.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">No queries</p>}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
