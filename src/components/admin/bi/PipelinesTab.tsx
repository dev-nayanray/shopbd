'use client';

import {
  Plus,
  Search,
  Play,
  Pause,
  RefreshCw,
  MoreHorizontal,
  Database,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowRight,
  Eye,
  Trash2,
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
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { formatDateTime } from '@/lib/utils-ecommerce';
import type { EtlPipeline } from './types';

const pipelineStatusColors: Record<string, string> = {
  active: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300',
  paused: 'bg-amber-100 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300',
  error: 'bg-red-100 text-red-700 dark:bg-red-950/30 dark:text-red-300',
};

const runStatusIcons: Record<string, React.ElementType> = {
  success: CheckCircle2,
  failed: XCircle,
};

export function PipelinesTab() {
  const [pipelines, setPipelines] = useState<EtlPipeline[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showDialog, setShowDialog] = useState(false);
  const [showLogDialog, setShowLogDialog] = useState(false);
  const [selectedPipeline, setSelectedPipeline] = useState<EtlPipeline | null>(null);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [isRunning, setIsRunning] = useState<string | null>(null);

  useEffect(() => {
    fetchPipelines();
  }, []);

  const fetchPipelines = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/bi/etl-pipelines');
      const data = await res.json();
      setPipelines(data.pipelines || []);
    } catch {
      toast.error('Failed to fetch pipelines');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    try {
      const res = await fetch('/api/bi/etl-pipelines', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          source: formData.source || '{}',
          transform: formData.transform || '{}',
          destination: formData.destination || '{}',
          schedule: formData.schedule || null,
          status: formData.status || 'active',
        }),
      });
      await res.json();
      toast.success('Pipeline created');
      setShowDialog(false);
      setFormData({});
      fetchPipelines();
    } catch {
      toast.error('Failed to create pipeline');
    }
  };

  const handleRun = async (id: string) => {
    try {
      setIsRunning(id);
      const res = await fetch('/api/bi/etl-pipelines', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, action: 'run' }),
      });
      await res.json();
      toast.success('Pipeline triggered');
      fetchPipelines();
    } catch {
      toast.error('Failed to trigger pipeline');
    } finally {
      setIsRunning(null);
    }
  };

  const handleToggle = async (pipeline: EtlPipeline) => {
    try {
      const newStatus = pipeline.status === 'active' ? 'paused' : 'active';
      await fetch('/api/bi/etl-pipelines', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: pipeline.id, status: newStatus }),
      });
      toast.success(`Pipeline ${newStatus}`);
      fetchPipelines();
    } catch {
      toast.error('Failed to update pipeline');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await fetch(`/api/bi/etl-pipelines?id=${id}`, { method: 'DELETE' });
      toast.success('Pipeline deleted');
      fetchPipelines();
    } catch {
      toast.error('Failed to delete pipeline');
    }
  };

  const parseJson = (str: string): Record<string, unknown> => {
    try { return JSON.parse(str); } catch { return {}; }
  };

  const filteredPipelines = pipelines.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}><CardContent className="p-4"><Skeleton className="h-20 w-full" /></CardContent></Card>
          ))}
        </div>
        <Card><CardContent className="p-0"><Skeleton className="h-64 w-full" /></CardContent></Card>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">Active Pipelines</div><div className="text-2xl font-bold text-emerald-600">{pipelines.filter(p => p.status === 'active').length}</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">Paused</div><div className="text-2xl font-bold text-amber-600">{pipelines.filter(p => p.status === 'paused').length}</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">Error</div><div className="text-2xl font-bold text-red-600">{pipelines.filter(p => p.status === 'error').length}</div></CardContent></Card>
      </div>

      {/* Actions Bar */}
      <div className="flex items-center justify-between gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search pipelines..." className="pl-9" />
        </div>
        <Button onClick={() => { setFormData({}); setShowDialog(true); }}>
          <Plus className="size-4 mr-1" /> New Pipeline
        </Button>
      </div>

      {/* Pipelines Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead className="hidden md:table-cell">Source</TableHead>
                <TableHead className="hidden lg:table-cell">Destination</TableHead>
                <TableHead className="hidden sm:table-cell">Schedule</TableHead>
                <TableHead>Last Run</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredPipelines.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    No pipelines found. Create one to get started.
                  </TableCell>
                </TableRow>
              ) : filteredPipelines.map((p) => {
                const source = parseJson(p.source);
                const dest = parseJson(p.destination);
                const RunIcon = p.lastRunStatus ? (runStatusIcons[p.lastRunStatus] || Clock) : Clock;
                return (
                  <TableRow key={p.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Database className="size-4 text-emerald-600 shrink-0" />
                        <span className="font-medium">{p.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell text-sm text-muted-foreground">
                      {(source as Record<string, string>).type || '—'}
                    </TableCell>
                    <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">
                      {(dest as Record<string, string>).type || '—'}
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      {p.schedule ? <Badge variant="outline" className="text-[10px] font-mono">{p.schedule}</Badge> : <span className="text-sm text-muted-foreground">Manual</span>}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <RunIcon className={`size-3.5 ${p.lastRunStatus === 'success' ? 'text-emerald-500' : p.lastRunStatus === 'failed' ? 'text-red-500' : 'text-gray-400'}`} />
                        <span className="text-sm text-muted-foreground">{p.lastRunAt ? formatDateTime(p.lastRunAt) : 'Never'}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={`text-[10px] ${pipelineStatusColors[p.status] || pipelineStatusColors.active}`}>
                        {p.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="sm" onClick={() => handleRun(p.id)} disabled={isRunning === p.id}>
                          {isRunning === p.id ? <RefreshCw className="size-4 animate-spin" /> : <Play className="size-4" />}
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleToggle(p)}>
                          {p.status === 'active' ? <Pause className="size-4" /> : <Play className="size-4" />}
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm"><MoreHorizontal className="size-4" /></Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => { setSelectedPipeline(p); setShowLogDialog(true); }}>
                              <Eye className="size-4 mr-2" /> View Logs
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-red-600" onClick={() => handleDelete(p.id)}>
                              <Trash2 className="size-4 mr-2" /> Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Create Pipeline Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Create ETL Pipeline</DialogTitle>
            <DialogDescription>Configure a data pipeline with source, transformations, and destination</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Pipeline Name</Label>
              <Input value={formData.name || ''} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="My Data Pipeline" />
            </div>

            <div className="border rounded-lg p-4 space-y-3">
              <h4 className="text-sm font-medium flex items-center gap-2"><Database className="size-4 text-emerald-600" /> Source</h4>
              <Textarea value={formData.source || ''} onChange={(e) => setFormData({ ...formData, source: e.target.value })} placeholder='{"type": "postgresql", "query": "SELECT * FROM orders"}' className="font-mono text-sm" />
            </div>

            <div className="border rounded-lg p-4 space-y-3">
              <h4 className="text-sm font-medium flex items-center gap-2"><ArrowRight className="size-4 text-amber-600" /> Transformations</h4>
              <Textarea value={formData.transform || ''} onChange={(e) => setFormData({ ...formData, transform: e.target.value })} placeholder='{"steps": ["filter_active", "aggregate_daily"]}' className="font-mono text-sm" />
            </div>

            <div className="border rounded-lg p-4 space-y-3">
              <h4 className="text-sm font-medium flex items-center gap-2"><Database className="size-4 text-sky-600" /> Destination</h4>
              <Textarea value={formData.destination || ''} onChange={(e) => setFormData({ ...formData, destination: e.target.value })} placeholder='{"type": "clickhouse", "table": "analytics_orders"}' className="font-mono text-sm" />
            </div>

            <div>
              <Label>Schedule (Cron Expression)</Label>
              <Input value={formData.schedule || ''} onChange={(e) => setFormData({ ...formData, schedule: e.target.value })} placeholder="0 */6 * * *" />
              <p className="text-xs text-muted-foreground mt-1">Leave empty for manual execution only</p>
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowDialog(false)}>Cancel</Button>
              <Button onClick={handleCreate} disabled={!formData.name}>
                <Play className="size-4 mr-1" /> Create Pipeline
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Pipeline Logs Dialog */}
      <Dialog open={showLogDialog} onOpenChange={setShowLogDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Database className="size-5 text-emerald-600" />
              {selectedPipeline?.name} — Run History
            </DialogTitle>
            <DialogDescription>Pipeline execution logs</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {selectedPipeline?.lastRunAt ? (
              <div className="space-y-2">
                <div className={`flex items-center gap-2 p-3 rounded-lg border ${selectedPipeline.lastRunStatus === 'success' ? 'bg-emerald-50 dark:bg-emerald-950/20' : 'bg-red-50 dark:bg-red-950/20'}`}>
                  {selectedPipeline.lastRunStatus === 'success' ? (
                    <CheckCircle2 className="size-4 text-emerald-600" />
                  ) : (
                    <XCircle className="size-4 text-red-600" />
                  )}
                  <div className="flex-1">
                    <p className="text-sm font-medium">{selectedPipeline.lastRunStatus === 'success' ? 'Completed successfully' : 'Failed'}</p>
                    <p className="text-xs text-muted-foreground">{formatDateTime(selectedPipeline.lastRunAt)}</p>
                  </div>
                </div>
                <div className="bg-muted p-3 rounded-lg font-mono text-xs space-y-1">
                  <p className="text-emerald-600">[INFO] Starting pipeline: {selectedPipeline.name}</p>
                  <p className="text-emerald-600">[INFO] Reading from source...</p>
                  <p className="text-emerald-600">[INFO] Applying transformations...</p>
                  <p className="text-emerald-600">[INFO] Writing to destination...</p>
                  <p className={selectedPipeline.lastRunStatus === 'success' ? 'text-emerald-600' : 'text-red-600'}>
                    [{selectedPipeline.lastRunStatus === 'success' ? 'SUCCESS' : 'ERROR'}] Pipeline {selectedPipeline.lastRunStatus}
                  </p>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Clock className="mx-auto mb-2 size-8 text-muted-foreground/50" />
                <p className="text-sm">No run history available</p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
