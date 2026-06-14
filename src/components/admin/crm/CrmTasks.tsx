'use client';

import {
  Plus, AlertTriangle, CheckCircle2,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { formatDateShort, PRIORITY_COLORS } from './types';
import type { CrmTask } from './types';

export function CrmTasks() {
  const [tasks, setTasks] = useState<CrmTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState('');
  const [myTasksOnly, setMyTasksOnly] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', dueDate: '', priority: 'medium', type: 'follow_up', assigneeId: '' });

  useEffect(() => { fetchTasks(); }, [statusFilter]);

  async function fetchTasks() {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: '50' });
      if (statusFilter) params.set('status', statusFilter);
      const res = await fetch(`/api/crm/tasks?${params}`);
      if (res.ok) {
        const json = await res.json();
        setTasks(json.tasks || json.data || []);
      }
    } catch { console.error('Failed to fetch tasks'); }
    finally { setLoading(false); }
  }

  async function handleCreate() {
    if (!form.title) { toast.error('Title required'); return; }
    try {
      const res = await fetch('/api/crm/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.ok) { toast.success('Task created'); setCreateOpen(false); fetchTasks(); }
    } catch { toast.error('Failed to create task'); }
  }

  async function handleStatusChange(id: string, status: string) {
    try {
      const res = await fetch(`/api/crm/tasks/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (res.ok) { toast.success('Task updated'); fetchTasks(); }
    } catch { toast.error('Failed to update task'); }
  }

  const overdueTasks = tasks.filter((t) => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'completed');

  return (
    <div className="space-y-4">
      {overdueTasks.length > 0 && (
        <Card className="border-red-200 bg-red-50 dark:bg-red-950/30 dark:border-red-800">
          <CardContent className="p-4 flex items-center gap-3">
            <AlertTriangle className="size-5 text-red-600" />
            <div><p className="text-sm font-medium text-red-700 dark:text-red-300">{overdueTasks.length} overdue task{overdueTasks.length !== 1 ? 's' : ''}</p><p className="text-xs text-red-600 dark:text-red-400">Review and update overdue items</p></div>
          </CardContent>
        </Card>
      )}

      <div className="flex items-center gap-3 flex-wrap">
        <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v === 'all' ? '' : v); }}>
          <SelectTrigger className="w-[140px]"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent><SelectItem value="all">All Status</SelectItem><SelectItem value="pending">Pending</SelectItem><SelectItem value="in_progress">In Progress</SelectItem><SelectItem value="completed">Completed</SelectItem></SelectContent>
        </Select>
        <Button onClick={() => setCreateOpen(true)} className="bg-emerald-600 hover:bg-emerald-700"><Plus className="size-4 mr-1" /> New Task</Button>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-3">{Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
          ) : tasks.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground">No tasks found</div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow><TableHead>Title</TableHead><TableHead>Priority</TableHead><TableHead>Status</TableHead><TableHead>Type</TableHead><TableHead>Due Date</TableHead><TableHead>Related To</TableHead><TableHead>Actions</TableHead></TableRow>
                </TableHeader>
                <TableBody>
                  {tasks.map((task) => (
                    <TableRow key={task.id}>
                      <TableCell className="font-medium">{task.title}</TableCell>
                      <TableCell><Badge className={PRIORITY_COLORS[task.priority] || ''}>{task.priority}</Badge></TableCell>
                      <TableCell>
                        <Badge variant="outline" className={task.status === 'completed' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : task.status === 'in_progress' ? 'bg-blue-50 text-blue-700 border-blue-200' : ''}>{task.status}</Badge>
                      </TableCell>
                      <TableCell className="text-sm capitalize">{task.type.replace('_', ' ')}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{formatDateShort(task.dueDate)}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{task.contact ? `${task.contact.firstName} ${task.contact.lastName}` : '—'}</TableCell>
                      <TableCell>
                        {task.status !== 'completed' && (
                          <Button variant="ghost" size="sm" className="text-emerald-600 h-7 text-xs" onClick={() => handleStatusChange(task.id, 'completed')}>
                            <CheckCircle2 className="size-3 mr-1" /> Complete
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader><DialogTitle>Create Task</DialogTitle><DialogDescription>Add a new CRM task</DialogDescription></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2"><Label>Title</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Follow up with client" /></div>
            <div className="space-y-2"><Label>Description</Label><Textarea value={form.description || ''} onChange={(e) => setForm({ ...form, description: e.target.value })} className="min-h-[80px]" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Priority</Label>
                <Select value={form.priority} onValueChange={(v) => setForm({ ...form, priority: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="low">Low</SelectItem><SelectItem value="medium">Medium</SelectItem><SelectItem value="high">High</SelectItem><SelectItem value="urgent">Urgent</SelectItem></SelectContent>
                </Select>
              </div>
              <div className="space-y-2"><Label>Type</Label>
                <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="call">Call</SelectItem><SelectItem value="email">Email</SelectItem><SelectItem value="meeting">Meeting</SelectItem><SelectItem value="follow_up">Follow Up</SelectItem><SelectItem value="demo">Demo</SelectItem><SelectItem value="proposal">Proposal</SelectItem></SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2"><Label>Due Date</Label><Input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} /></div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleCreate}>Create Task</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
