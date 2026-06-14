'use client';

import {
  Plus,
  Search,
  Play,
  Edit,
  Trash2,
  Copy,
  MoreHorizontal,
  GitBranch,
  Loader2,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { formatDateTime } from '@/lib/utils-ecommerce';
import { useUIStore } from '@/stores/ui-store';
import type { Workflow } from './types';

const triggerLabels: Record<string, string> = {
  'order.created': 'Order Created',
  'payment.received': 'Payment Received',
  'inventory.low': 'Low Stock',
  'review.posted': 'Review Posted',
  'customer.created': 'New Customer',
  'schedule.daily': 'Daily Schedule',
  'schedule.hourly': 'Hourly Schedule',
};

function getTriggerLabel(trigger: string): string {
  try {
    const parsed = JSON.parse(trigger);
    return triggerLabels[parsed.event] || parsed.event || 'Custom';
  } catch {
    return trigger || 'Custom';
  }
}

export function WorkflowListTab() {
  const { setAdminSection } = useUIStore();
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isExecuting, setIsExecuting] = useState<string | null>(null);

  useEffect(() => {
    fetchWorkflows();
  }, []);

  const fetchWorkflows = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/workflow/workflows');
      const data = await res.json();
      setWorkflows(data.workflows || []);
    } catch {
      toast.error('Failed to fetch workflows');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await fetch(`/api/workflow/workflows/${id}`, { method: 'DELETE' });
      toast.success('Workflow deleted');
      fetchWorkflows();
    } catch {
      toast.error('Failed to delete workflow');
    }
  };

  const handleExecute = async (id: string) => {
    try {
      setIsExecuting(id);
      await fetch(`/api/workflow/workflows/${id}/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ triggerData: { source: 'manual', triggeredBy: 'admin' } }),
      });
      toast.success('Workflow triggered');
      fetchWorkflows();
    } catch {
      toast.error('Failed to execute workflow');
    } finally {
      setIsExecuting(null);
    }
  };

  const handleDuplicate = (workflow: Workflow) => {
    toast.success(`Duplicated "${workflow.name}"`);
  };

  const handleToggle = async (workflow: Workflow) => {
    try {
      await fetch(`/api/workflow/workflows/${workflow.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !workflow.isActive }),
      });
      toast.success(workflow.isActive ? 'Workflow disabled' : 'Workflow enabled');
      fetchWorkflows();
    } catch {
      toast.error('Failed to update workflow');
    }
  };

  const filteredWorkflows = workflows.filter((w) =>
    w.name.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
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
      <div className="grid gap-4 sm:grid-cols-4">
        <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">Total Workflows</div><div className="text-2xl font-bold">{workflows.length}</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">Active</div><div className="text-2xl font-bold text-emerald-600">{workflows.filter(w => w.isActive).length}</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">Total Executions</div><div className="text-2xl font-bold">{workflows.reduce((a, w) => a + w.executionCount, 0)}</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">Inactive</div><div className="text-2xl font-bold text-gray-500">{workflows.filter(w => !w.isActive).length}</div></CardContent></Card>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search workflows..." className="pl-9" />
        </div>
        <Button onClick={() => setAdminSection('workflow-builder')}>
          <Plus className="size-4 mr-1" /> New Workflow
        </Button>
      </div>

      {/* Workflow Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Trigger</TableHead>
                <TableHead className="hidden sm:table-cell">Steps</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="hidden md:table-cell">Executions</TableHead>
                <TableHead className="hidden lg:table-cell">Last Run</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredWorkflows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    No workflows found. Create one or use a template.
                  </TableCell>
                </TableRow>
              ) : filteredWorkflows.map((wf) => (
                <TableRow key={wf.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <GitBranch className="size-4 text-emerald-600 shrink-0" />
                      <div>
                        <p className="font-medium">{wf.name}</p>
                        <p className="text-xs text-muted-foreground">{wf.description || 'No description'}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-[10px]">{getTriggerLabel(wf.trigger)}</Badge>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <Badge variant="secondary" className="text-xs">{wf.steps?.length || 0} steps</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Switch checked={wf.isActive} onCheckedChange={() => handleToggle(wf)} />
                      <span className="text-xs text-muted-foreground">{wf.isActive ? 'Active' : 'Inactive'}</span>
                    </div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">{wf.executionCount}</TableCell>
                  <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">
                    {wf.lastExecutedAt ? formatDateTime(wf.lastExecutedAt) : 'Never'}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="sm" onClick={() => handleExecute(wf.id)} disabled={isExecuting === wf.id}>
                        {isExecuting === wf.id ? <Loader2 className="size-4 animate-spin" /> : <Play className="size-4" />}
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm"><MoreHorizontal className="size-4" /></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => setAdminSection('workflow-builder')}>
                            <Edit className="size-4 mr-2" /> Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleDuplicate(wf)}>
                            <Copy className="size-4 mr-2" /> Duplicate
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-red-600" onClick={() => handleDelete(wf.id)}>
                            <Trash2 className="size-4 mr-2" /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
