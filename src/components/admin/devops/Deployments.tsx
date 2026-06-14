'use client';

import { Rocket, RotateCcw, CheckCircle2, XCircle, Clock, Plus } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatDateTime } from '@/lib/utils-ecommerce';

interface Deployment {
  id: string; version: string; environment: string; status: string;
  strategy: string; deployedBy: string | null; deployedAt: string | null;
  rollbackVersion: string | null; createdAt: string;
}

const STATUS_BADGE: Record<string, { cls: string; icon: React.ElementType }> = {
  pending: { cls: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-950 dark:text-yellow-300', icon: Clock },
  deploying: { cls: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300', icon: Rocket },
  deployed: { cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300', icon: CheckCircle2 },
  failed: { cls: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300', icon: XCircle },
  rolled_back: { cls: 'bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300', icon: RotateCcw },
};

export function Deployments() {
  const [deployments, setDeployments] = useState<Deployment[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/devops/deployments');
        if (res.ok) { const d = await res.json(); setDeployments(d.deployments || d.data || []); }
      } catch { /* silent */ }
      setLoading(false);
    })();
  }, []);

  async function refreshDeployments() {
    setLoading(true);
    try {
      const res = await fetch('/api/devops/deployments');
      if (res.ok) { const d = await res.json(); setDeployments(d.deployments || d.data || []); }
    } catch { /* silent */ }
    setLoading(false);
  }

  async function handleRollback(id: string, version: string) {
    try {
      const res = await fetch(`/api/devops/deployments/${id}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'rollback', version }),
      });
      if (res.ok) { toast.success(`Rolled back to ${version}`); refreshDeployments(); }
      else toast.error('Rollback failed');
    } catch { toast.error('Rollback failed'); }
  }

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const body = { version: fd.get('version'), environment: fd.get('environment'), strategy: fd.get('strategy') };
    try {
      const res = await fetch('/api/devops/deployments', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
      });
      if (res.ok) { toast.success('Deployment created'); setOpen(false); refreshDeployments(); }
      else toast.error('Failed to create deployment');
    } catch { toast.error('Failed to create deployment'); }
  }

  if (loading) return <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Deployment History</h3>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button size="sm" className="bg-emerald-600 hover:bg-emerald-700"><Plus className="mr-1 size-4" />New Deploy</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Create Deployment</DialogTitle></DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div><Label>Version</Label><Input name="version" placeholder="v1.2.3" required /></div>
              <div><Label>Environment</Label>
                <Select name="environment" defaultValue="staging"><SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="development">Development</SelectItem><SelectItem value="staging">Staging</SelectItem><SelectItem value="production">Production</SelectItem></SelectContent>
                </Select>
              </div>
              <div><Label>Strategy</Label>
                <Select name="strategy" defaultValue="rolling"><SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="rolling">Rolling</SelectItem><SelectItem value="blue_green">Blue/Green</SelectItem><SelectItem value="canary">Canary</SelectItem></SelectContent>
                </Select>
              </div>
              <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700">Deploy</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow><TableHead>Version</TableHead><TableHead>Environment</TableHead><TableHead>Strategy</TableHead><TableHead>Status</TableHead><TableHead>Deployed At</TableHead><TableHead>Action</TableHead></TableRow></TableHeader>
            <TableBody>
              {deployments.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No deployments found</TableCell></TableRow>
              ) : deployments.map((d) => {
                const sb = STATUS_BADGE[d.status] || STATUS_BADGE.pending;
                const Icon = sb.icon;
                return (
                  <TableRow key={d.id}>
                    <TableCell className="font-mono font-medium">{d.version}</TableCell>
                    <TableCell><Badge variant="outline" className="capitalize">{d.environment}</Badge></TableCell>
                    <TableCell className="capitalize">{d.strategy.replace('_', '/')}</TableCell>
                    <TableCell><Badge className={`${sb.cls} gap-1`}><Icon className="size-3" />{d.status.replace('_', ' ')}</Badge></TableCell>
                    <TableCell className="text-sm text-muted-foreground">{d.deployedAt ? formatDateTime(d.deployedAt) : '—'}</TableCell>
                    <TableCell>
                      {d.rollbackVersion && d.status === 'deployed' && (
                        <Button size="sm" variant="outline" onClick={() => handleRollback(d.id, d.rollbackVersion!)}><RotateCcw className="mr-1 size-3" />Rollback</Button>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

export default Deployments;
