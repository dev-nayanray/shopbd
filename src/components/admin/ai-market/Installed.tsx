'use client';

import { Bot, RefreshCw, Settings, Trash2, CheckCircle2, Package } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import type { AgentInstallation } from './types';

export function Installed() {
  const [installations, setInstallations] = useState<AgentInstallation[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchInstallations = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/ai-marketplace/installations');
      const data = await res.json();
      setInstallations(data.installations || data.data || []);
    } catch { toast.error('Failed to fetch installations'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchInstallations(); }, []);

  const handleUninstall = async (id: string) => {
    try {
      const res = await fetch(`/api/ai-marketplace/installations?id=${id}`, { method: 'DELETE' });
      if (res.ok) { toast.success('Agent uninstalled'); fetchInstallations(); }
      else toast.error('Failed to uninstall');
    } catch { toast.error('Failed to uninstall'); }
  };

  const handleToggle = async (id: string, isActive: boolean) => {
    try {
      const res = await fetch(`/api/ai-marketplace/installations?id=${id}`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !isActive }),
      });
      if (res.ok) { toast.success(`Agent ${!isActive ? 'enabled' : 'disabled'}`); fetchInstallations(); }
      else toast.error('Failed to update');
    } catch { toast.error('Failed to update'); }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Installed Agents</h3>
        <Button variant="outline" size="sm" onClick={fetchInstallations}><RefreshCw className="mr-1 size-3.5" />Refresh</Button>
      </div>

      {loading ? (
        <div className="space-y-2">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}</div>
      ) : installations.length === 0 ? (
        <Card><CardContent className="p-8 text-center text-muted-foreground"><Package className="mx-auto mb-2 size-8 opacity-50" /><p>No agents installed yet. Browse the marketplace!</p></CardContent></Card>
      ) : (
        <div className="grid gap-4">
          {installations.map(inst => (
            <Card key={inst.id}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-100 dark:bg-emerald-900/30"><Bot className="size-5 text-emerald-600" /></div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold">Agent {inst.agentId.substring(0, 8)}</h4>
                        {inst.isActive ? <Badge variant="default" className="bg-emerald-600 gap-1"><CheckCircle2 className="size-3" />Active</Badge> : <Badge variant="secondary">Inactive</Badge>}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Installed {new Date(inst.createdAt).toLocaleDateString()}
                        {inst.lastRunAt && ` · Last run ${new Date(inst.lastRunAt).toLocaleDateString()}`}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => handleToggle(inst.id, inst.isActive)}>{inst.isActive ? 'Disable' : 'Enable'}</Button>
                    <Button variant="outline" size="sm"><Settings className="size-3.5" /></Button>
                    <Button variant="outline" size="sm" className="text-destructive hover:text-destructive" onClick={() => handleUninstall(inst.id)}><Trash2 className="size-3.5" /></Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
