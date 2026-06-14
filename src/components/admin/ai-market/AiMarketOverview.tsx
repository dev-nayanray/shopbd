'use client';

import { Bot, Download, Star } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import type { AiAgent, AgentInstallation } from './types';

export function AiMarketOverview() {
  const [loading, setLoading] = useState(true);
  const [agents, setAgents] = useState<AiAgent[]>([]);
  const [installations, setInstallations] = useState<AgentInstallation[]>([]);

  useEffect(() => { fetchAll(); }, []);

  async function fetchAll() {
    setLoading(true);
    try {
      const [aRes, iRes] = await Promise.allSettled([
        fetch('/api/ai-marketplace/agents?limit=100'),
        fetch('/api/ai-marketplace/installations'),
      ]);
      if (aRes.status === 'fulfilled' && aRes.value.ok) { const j = await aRes.value.json(); setAgents(j.agents || j.data || []); }
      if (iRes.status === 'fulfilled' && iRes.value.ok) { const j = await iRes.value.json(); setInstallations(j.installations || j.data || []); }
    } catch { /* silent */ }
    finally { setLoading(false); }
  }

  if (loading) return <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28" />)}</div>;

  const activeInstalls = installations.filter(i => i.isActive).length;
  const categories = [...new Set(agents.map(a => a.category))];
  const topCategory = categories.length > 0 ? categories.reduce((top, cat) => agents.filter(a => a.category === cat).length > agents.filter(a => a.category === top).length ? cat : top, categories[0]) : 'N/A';
  const topAgent = agents.length > 0 ? agents.reduce((top, a) => a.installCount > top.installCount ? a : top, agents[0]) : null;

  const stats = [
    { label: 'Installed', value: installations.length, icon: Download, color: 'text-emerald-600', sub: `${activeInstalls} active` },
    { label: 'Available', value: agents.length, icon: Bot, color: 'text-blue-600', sub: `${categories.length} categories` },
    { label: 'Top Category', value: topCategory, icon: Star, color: 'text-amber-600', sub: `${agents.filter(a => a.category === topCategory).length} agents` },
    { label: 'Most Popular', value: topAgent ? topAgent.name.substring(0, 12) : 'N/A', icon: Download, color: 'text-purple-600', sub: topAgent ? `${topAgent.installCount} installs` : '' },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(s => (
          <Card key={s.label}>
            <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">{s.label}</CardTitle></CardHeader>
            <CardContent>
              <div className="flex items-center gap-2"><s.icon className={`size-5 ${s.color}`} /><span className="text-xl font-bold truncate">{s.value}</span></div>
              <p className="text-xs text-muted-foreground mt-1">{s.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Bot className="size-4" />Popular Categories</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {categories.slice(0, 6).map(cat => {
              const count = agents.filter(a => a.category === cat).length;
              const pct = agents.length > 0 ? Math.round((count / agents.length) * 100) : 0;
              return (
                <div key={cat} className="flex items-center gap-3">
                  <span className="text-sm capitalize w-20">{cat}</span>
                  <div className="flex-1 bg-muted rounded-full h-2"><div className="bg-emerald-500 h-2 rounded-full" style={{ width: `${pct}%` }} /></div>
                  <span className="text-sm font-medium w-8 text-right">{count}</span>
                </div>
              );
            })}
            {categories.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">No agents available</p>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Download className="size-4" />Recent Installations</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {installations.slice(0, 5).map(inst => (
              <div key={inst.id} className="flex items-center justify-between p-3 rounded-lg border">
                <div className="flex items-center gap-2">
                  <div className="size-8 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center"><Bot className="size-4 text-emerald-600" /></div>
                  <div><p className="text-sm font-medium">{inst.agentId.substring(0, 8)}</p><p className="text-xs text-muted-foreground">{inst.isActive ? 'Active' : 'Inactive'}</p></div>
                </div>
                <span className="text-xs text-muted-foreground">{new Date(inst.createdAt).toLocaleDateString()}</span>
              </div>
            ))}
            {installations.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">No installations</p>}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
