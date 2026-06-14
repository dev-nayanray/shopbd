'use client';

import {
  Plus, Search, Play, Pause, RefreshCw, MoreHorizontal, Database,
  CheckCircle2, XCircle, Clock, ArrowRight, Eye, Trash2,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { formatDateTime } from '@/lib/utils-ecommerce';
import type { EtlPipeline } from './types';

const statusColors: Record<string, string> = {
  active: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300',
  paused: 'bg-amber-100 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300',
  error: 'bg-red-100 text-red-700 dark:bg-red-950/30 dark:text-red-300',
};

export function Pipelines() {
  const [pipelines, setPipelines] = useState<EtlPipeline[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showDialog, setShowDialog] = useState(false);
  const [showLogDialog, setShowLogDialog] = useState(false);
  const [selected, setSelected] = useState<EtlPipeline | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [isRunning, setIsRunning] = useState<string | null>(null);

  useEffect(() => { fetchPipelines(); }, []);

  const fetchPipelines = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/bi/etl-pipelines');
      const data = await res.json();
      setPipelines(data.pipelines || []);
    } catch { toast.error('Failed to fetch pipelines'); }
    finally { setLoading(false); }
  };

  const handleCreate = async () => {
    try {
      await fetch('/api/bi/etl-pipelines', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: form.name, source: form.source || '{}', transform: form.transform || '{}', destination: form.destination || '{}', schedule: form.schedule || null, status: form.status || 'active' }),
      });
      toast.success('Pipeline created'); setShowDialog(false); setForm({}); fetchPipelines();
    } catch { toast.error('Failed to create pipeline'); }
  };

  const handleRun = async (id: string) => {
    try {
      setIsRunning(id);
      await fetch('/api/bi/etl-pipelines', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, action: 'run' }) });
      toast.success('Pipeline triggered'); fetchPipelines();
    } catch { toast.error('Failed to trigger pipeline'); }
    finally { setIsRunning(null); }
  };

  const handleToggle = async (p: EtlPipeline) => {
    try {
      const ns = p.status === 'active' ? 'paused' : 'active';
      await fetch('/api/bi/etl-pipelines', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: p.id, status: ns }) });
      toast.success(`Pipeline ${ns}`); fetchPipelines();
    } catch { toast.error('Failed to update pipeline'); }
  };

  const handleDelete = async (id: string) => {
    try { await fetch(`/api/bi/etl-pipelines?id=${id}`, { method: 'DELETE' }); toast.success('Pipeline deleted'); fetchPipelines(); }
    catch { toast.error('Failed to delete pipeline'); }
  };

  const parseJson = (str: string) => { try { return JSON.parse(str); } catch { return {}; } };
  const filtered = pipelines.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

  if (loading) return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">{Array.from({ length: 3 }).map((_, i) => <Card key={i}><CardContent className="p-4"><Skeleton className="h-20 w-full" /></CardContent></Card>)}</div>
      <Card><CardContent className="p-0"><Skeleton className="h-64 w-full" /></CardContent></Card>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">Active</div><div className="text-2xl font-bold text-emerald-600">{pipelines.filter(p => p.status === 'active').length}</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">Paused</div><div className="text-2xl font-bold text-amber-600">{pipelines.filter(p => p.status === 'paused').length}</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">Error</div><div className="text-2xl font-bold text-red-600">{pipelines.filter(p => p.status === 'error').length}</div></CardContent></Card>
      </div>

      <div className="flex items-center justify-between gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search pipelines..." className="pl-9" />
        </div>
        <Button onClick={() => { setForm({}); setShowDialog(true); }}><Plus className="size-4 mr-1" /> New Pipeline</Button>
      </div>

      <Card><CardContent className="p-0">
        <Table>
          <TableHeader><TableRow>
            <TableHead>Name</TableHead><TableHead className="hidden md:table-cell">Source</TableHead>
            <TableHead className="hidden lg:table-cell">Destination</TableHead><TableHead className="hidden sm:table-cell">Schedule</TableHead>
            <TableHead>Last Run</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No pipelines found.</TableCell></TableRow>
            ) : filtered.map(p => {
              const src = parseJson(p.source) as Record<string, string>, dst = parseJson(p.destination) as Record<string, string>;
              const RunIcon = p.lastRunStatus === 'success' ? CheckCircle2 : p.lastRunStatus === 'failed' ? XCircle : Clock;
              return (
                <TableRow key={p.id}>
                  <TableCell><div className="flex items-center gap-2"><Database className="size-4 text-emerald-600 shrink-0" /><span className="font-medium">{p.name}</span></div></TableCell>
                  <TableCell className="hidden md:table-cell text-sm text-muted-foreground">{src.type || '—'}</TableCell>
                  <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">{dst.type || '—'}</TableCell>
                  <TableCell className="hidden sm:table-cell">{p.schedule ? <Badge variant="outline" className="text-[10px] font-mono">{p.schedule}</Badge> : <span className="text-sm text-muted-foreground">Manual</span>}</TableCell>
                  <TableCell><div className="flex items-center gap-1.5"><RunIcon className={`size-3.5 ${p.lastRunStatus === 'success' ? 'text-emerald-500' : p.lastRunStatus === 'failed' ? 'text-red-500' : 'text-gray-400'}`} /><span className="text-sm text-muted-foreground">{p.lastRunAt ? formatDateTime(p.lastRunAt) : 'Never'}</span></div></TableCell>
                  <TableCell><Badge className={`text-[10px] ${statusColors[p.status] || statusColors.active}`}>{p.status}</Badge></TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="sm" onClick={() => handleRun(p.id)} disabled={isRunning === p.id}>{isRunning === p.id ? <RefreshCw className="size-4 animate-spin" /> : <Play className="size-4" />}</Button>
                      <Button variant="ghost" size="sm" onClick={() => handleToggle(p)}>{p.status === 'active' ? <Pause className="size-4" /> : <Play className="size-4" />}</Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild><Button variant="ghost" size="sm"><MoreHorizontal className="size-4" /></Button></DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => { setSelected(p); setShowLogDialog(true); }}><Eye className="size-4 mr-2" /> View Logs</DropdownMenuItem>
                          <DropdownMenuItem className="text-red-600" onClick={() => handleDelete(p.id)}><Trash2 className="size-4 mr-2" /> Delete</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </CardContent></Card>

      {/* Create Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle>Create ETL Pipeline</DialogTitle><DialogDescription>Configure source, transformations, and destination</DialogDescription></DialogHeader>
          <div className="space-y-4">
            <div><Label>Pipeline Name</Label><Input value={form.name || ''} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="My Data Pipeline" /></div>
            <div className="border rounded-lg p-4 space-y-3">
              <h4 className="text-sm font-medium flex items-center gap-2"><Database className="size-4 text-emerald-600" /> Source</h4>
              <Textarea value={form.source || ''} onChange={e => setForm({ ...form, source: e.target.value })} placeholder='{"type": "postgresql", "query": "SELECT * FROM orders"}' className="font-mono text-sm" />
            </div>
            <div className="border rounded-lg p-4 space-y-3">
              <h4 className="text-sm font-medium flex items-center gap-2"><ArrowRight className="size-4 text-amber-600" /> Transformations</h4>
              <Textarea value={form.transform || ''} onChange={e => setForm({ ...form, transform: e.target.value })} placeholder='{"steps": ["filter_active", "aggregate_daily"]}' className="font-mono text-sm" />
            </div>
            <div className="border rounded-lg p-4 space-y-3">
              <h4 className="text-sm font-medium flex items-center gap-2"><Database className="size-4 text-sky-600" /> Destination</h4>
              <Textarea value={form.destination || ''} onChange={e => setForm({ ...form, destination: e.target.value })} placeholder='{"type": "clickhouse", "table": "analytics_orders"}' className="font-mono text-sm" />
            </div>
            <div><Label>Schedule (Cron)</Label><Input value={form.schedule || ''} onChange={e => setForm({ ...form, schedule: e.target.value })} placeholder="0 */6 * * *" /><p className="text-xs text-muted-foreground mt-1">Leave empty for manual execution</p></div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowDialog(false)}>Cancel</Button>
              <Button onClick={handleCreate} disabled={!form.name}><Play className="size-4 mr-1" /> Create Pipeline</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Log Dialog */}
      <Dialog open={showLogDialog} onOpenChange={setShowLogDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle className="flex items-center gap-2"><Database className="size-5 text-emerald-600" />{selected?.name} — Run History</DialogTitle><DialogDescription>Pipeline execution logs</DialogDescription></DialogHeader>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {selected?.lastRunAt ? (
              <div className="space-y-2">
                <div className={`flex items-center gap-2 p-3 rounded-lg border ${selected.lastRunStatus === 'success' ? 'bg-emerald-50 dark:bg-emerald-950/20' : 'bg-red-50 dark:bg-red-950/20'}`}>
                  {selected.lastRunStatus === 'success' ? <CheckCircle2 className="size-4 text-emerald-600" /> : <XCircle className="size-4 text-red-600" />}
                  <div className="flex-1"><p className="text-sm font-medium">{selected.lastRunStatus === 'success' ? 'Completed successfully' : 'Failed'}</p><p className="text-xs text-muted-foreground">{formatDateTime(selected.lastRunAt)}</p></div>
                </div>
                <div className="bg-muted p-3 rounded-lg font-mono text-xs space-y-1">
                  <p className="text-emerald-600">[INFO] Starting pipeline: {selected.name}</p>
                  <p className="text-emerald-600">[INFO] Reading from source...</p>
                  <p className="text-emerald-600">[INFO] Applying transformations...</p>
                  <p className="text-emerald-600">[INFO] Writing to destination...</p>
                  <p className={selected.lastRunStatus === 'success' ? 'text-emerald-600' : 'text-red-600'}>[{selected.lastRunStatus === 'success' ? 'SUCCESS' : 'ERROR'}] Pipeline {selected.lastRunStatus}</p>
                </div>
              </div>
            ) : <div className="text-center py-8 text-muted-foreground"><Clock className="mx-auto mb-2 size-8 text-muted-foreground/50" /><p className="text-sm">No run history available</p></div>}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default Pipelines;
