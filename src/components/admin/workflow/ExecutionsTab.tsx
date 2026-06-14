'use client';

import {
  Clock,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Loader2,
  Eye,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { formatDateTime } from '@/lib/utils-ecommerce';
import type { Workflow, WorkflowExecution } from './types';

const executionStatusColors: Record<string, string> = {
  running: 'bg-blue-100 text-blue-700 dark:bg-blue-950/30 dark:text-blue-300',
  completed: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300',
  failed: 'bg-red-100 text-red-700 dark:bg-red-950/30 dark:text-red-300',
  cancelled: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
};

export function ExecutionsTab() {
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [executions, setExecutions] = useState<WorkflowExecution[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDetail, setShowDetail] = useState(false);
  const [selectedExec, setSelectedExec] = useState<WorkflowExecution | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/workflow/workflows');
      const data = await res.json();
      const wfs = data.workflows || [];
      setWorkflows(wfs);

      // Fetch executions from each workflow
      const allExecs: WorkflowExecution[] = [];
      for (const wf of wfs.slice(0, 10)) {
        try {
          const wfRes = await fetch(`/api/workflow/workflows/${wf.id}`);
          const wfData = await wfRes.json();
          if (wfData.executions) allExecs.push(...wfData.executions);
        } catch { /* skip */ }
      }
      setExecutions(allExecs.sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime()).slice(0, 50));
    } catch {
      toast.error('Failed to fetch executions');
    } finally {
      setLoading(false);
    }
  };

  const handleRetry = async (exec: WorkflowExecution) => {
    try {
      await fetch(`/api/workflow/workflows/${exec.workflowId}/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ triggerData: { source: 'retry', originalExecutionId: exec.id } }),
      });
      toast.success('Workflow re-triggered');
      fetchData();
    } catch {
      toast.error('Failed to retry execution');
    }
  };

  const getWorkflowName = (workflowId: string) => {
    const wf = workflows.find(w => w.id === workflowId);
    return wf?.name || workflowId.slice(0, 8) + '...';
  };

  const getDuration = (exec: WorkflowExecution) => {
    if (!exec.completedAt) return '—';
    const ms = new Date(exec.completedAt).getTime() - new Date(exec.startedAt).getTime();
    if (ms < 1000) return `${ms}ms`;
    if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
    return `${(ms / 60000).toFixed(1)}m`;
  };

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
        <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">Running</div><div className="text-2xl font-bold text-blue-600">{executions.filter(e => e.status === 'running').length}</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">Completed</div><div className="text-2xl font-bold text-emerald-600">{executions.filter(e => e.status === 'completed').length}</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">Failed</div><div className="text-2xl font-bold text-red-600">{executions.filter(e => e.status === 'failed').length}</div></CardContent></Card>
      </div>

      <h2 className="text-lg font-semibold flex items-center gap-2"><Clock className="size-5 text-emerald-600" /> Execution History</h2>

      {/* Executions Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Workflow</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="hidden sm:table-cell">Step</TableHead>
                <TableHead className="hidden md:table-cell">Duration</TableHead>
                <TableHead>Time</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {executions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    No executions yet. Trigger a workflow to see results here.
                  </TableCell>
                </TableRow>
              ) : executions.map((exec) => (
                <TableRow key={exec.id}>
                  <TableCell className="font-medium">{getWorkflowName(exec.workflowId)}</TableCell>
                  <TableCell>
                    <Badge className={`text-[10px] ${executionStatusColors[exec.status] || ''}`}>
                      {exec.status === 'running' && <Loader2 className="size-3 mr-1 animate-spin" />}
                      {exec.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">{exec.currentStep}</TableCell>
                  <TableCell className="hidden md:table-cell">{getDuration(exec)}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{formatDateTime(exec.startedAt)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="sm" onClick={() => { setSelectedExec(exec); setShowDetail(true); }}>
                        <Eye className="size-4" />
                      </Button>
                      {exec.status === 'failed' && (
                        <Button variant="ghost" size="sm" onClick={() => handleRetry(exec)} title="Retry">
                          <RotateCcw className="size-4" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Execution Detail Dialog */}
      <Dialog open={showDetail} onOpenChange={setShowDetail}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Execution Detail</DialogTitle>
            <DialogDescription>{selectedExec?.id}</DialogDescription>
          </DialogHeader>
          {selectedExec && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground">Status</p>
                  <Badge className={`text-xs ${executionStatusColors[selectedExec.status] || ''}`}>{selectedExec.status}</Badge>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Duration</p>
                  <p className="text-sm font-medium">{getDuration(selectedExec)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Started</p>
                  <p className="text-sm">{formatDateTime(selectedExec.startedAt)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Completed</p>
                  <p className="text-sm">{selectedExec.completedAt ? formatDateTime(selectedExec.completedAt) : '—'}</p>
                </div>
              </div>
              {selectedExec.error && (
                <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/20">
                  <p className="text-xs font-medium text-red-700 dark:text-red-400">Error</p>
                  <p className="text-sm text-red-600 dark:text-red-300 mt-1">{selectedExec.error}</p>
                </div>
              )}
              {selectedExec.result && (
                <div className="p-3 rounded-lg bg-muted">
                  <p className="text-xs font-medium text-muted-foreground">Result</p>
                  <p className="text-sm mt-1 font-mono">{selectedExec.result}</p>
                </div>
              )}
              {selectedExec.status === 'failed' && (
                <Button onClick={() => { handleRetry(selectedExec); setShowDetail(false); }} className="w-full">
                  <RotateCcw className="size-4 mr-1" /> Retry Execution
                </Button>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
