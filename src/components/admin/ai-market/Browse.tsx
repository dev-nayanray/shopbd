'use client';

import { Bot, Search, RefreshCw, Download, Star } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { CATEGORY_COLORS } from './types';
import type { AiAgent } from './types';

export function Browse() {
  const [agents, setAgents] = useState<AiAgent[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchAgents = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (categoryFilter !== 'all') params.set('category', categoryFilter);
      params.set('limit', '50');
      const res = await fetch(`/api/ai-marketplace/agents?${params}`);
      const data = await res.json();
      setAgents(data.agents || data.data || []);
    } catch { toast.error('Failed to fetch agents'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchAgents(); }, []);

  const handleInstall = async (agentId: string) => {
    try {
      const res = await fetch('/api/ai-marketplace/installations', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agentId }),
      });
      if (res.ok) { toast.success('Agent installed'); fetchAgents(); }
      else toast.error('Failed to install agent');
    } catch { toast.error('Failed to install agent'); }
  };

  const filtered = agents.filter(a => a.name.toLowerCase().includes(searchQuery.toLowerCase()) || a.description.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex gap-2 flex-wrap">
          <div className="relative"><Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" /><Input placeholder="Search agents..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="pl-9 w-[200px]" /></div>
          <Select value={categoryFilter} onValueChange={v => { setCategoryFilter(v); fetchAgents(); }}>
            <SelectTrigger className="w-[160px]"><SelectValue placeholder="Category" /></SelectTrigger>
            <SelectContent><SelectItem value="all">All Categories</SelectItem><SelectItem value="inventory">Inventory</SelectItem><SelectItem value="marketing">Marketing</SelectItem><SelectItem value="pricing">Pricing</SelectItem><SelectItem value="seo">SEO</SelectItem><SelectItem value="support">Support</SelectItem><SelectItem value="sales">Sales</SelectItem><SelectItem value="analytics">Analytics</SelectItem></SelectContent>
          </Select>
        </div>
        <Button variant="outline" size="sm" onClick={fetchAgents}><RefreshCw className="mr-1 size-3.5" />Refresh</Button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-48 w-full" />)}</div>
      ) : filtered.length === 0 ? (
        <Card><CardContent className="p-8 text-center text-muted-foreground"><Bot className="mx-auto mb-2 size-8 opacity-50" /><p>No agents found</p></CardContent></Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(agent => (
            <Card key={agent.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-100 dark:bg-emerald-900/30"><Bot className="size-5 text-emerald-600" /></div>
                    <div><h4 className="font-semibold text-sm">{agent.name}</h4><p className="text-xs text-muted-foreground">v{agent.version}</p></div>
                  </div>
                  <Badge variant="secondary" className={CATEGORY_COLORS[agent.category] || ''}>{agent.category}</Badge>
                </div>
                <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{agent.description}</p>
                <div className="flex items-center gap-3 mb-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><Star className="size-3 text-amber-500" />{agent.rating.toFixed(1)}</span>
                  <span className="flex items-center gap-1"><Download className="size-3" />{agent.installCount}</span>
                  <span>{agent.price === 0 ? 'Free' : `৳${agent.price}`}</span>
                </div>
                <Button size="sm" className="w-full" onClick={() => handleInstall(agent.id)}><Download className="mr-1 size-3.5" />Install</Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
