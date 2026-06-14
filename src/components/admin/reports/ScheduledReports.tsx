'use client';

import {
  Clock, Plus, Trash2, Send, RefreshCw, ChevronLeft, ChevronRight,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import { formatDate, formatDateTime } from '@/lib/utils-ecommerce';
import type { ReportItem } from './types';

const SCHEDULE_BADGE: Record<string, string> = {
  manual: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
  daily: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
  weekly: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
  monthly: 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300',
};

function getNextRun(schedule: string | null): string {
  if (!schedule || schedule === 'manual') return '—';
  const now = new Date();
  if (schedule === 'daily') { now.setDate(now.getDate() + 1); now.setHours(8, 0, 0); }
  if (schedule === 'weekly') { now.setDate(now.getDate() + (7 - now.getDay())); now.setHours(8, 0, 0); }
  if (schedule === 'monthly') { now.setMonth(now.getMonth() + 1); now.setDate(1); now.setHours(8, 0, 0); }
  return formatDate(now.toISOString());
}

export function ScheduledReports() {
  const [schedules, setSchedules] = useState<ReportItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 15;
  const [form, setForm] = useState({
    name: '', type: 'sales', format: 'csv', frequency: 'daily', recipients: '',
  });

  useEffect(() => { fetchSchedules(); }, [page]);

  async function fetchSchedules() {
    setLoading(true);
    try {
      const res = await fetch(`/api/saas/reports?page=${page}&limit=${limit}`);
      if (res.ok) {
        const json = await res.json();
        const data = (json.data || []).filter((r: ReportItem) => r.schedule && r.schedule !== 'manual');
        setSchedules(data.length > 0 ? data : (json.data || []));
        setTotal(json.pagination?.total || 0);
      }
    } catch { console.error('Failed to fetch schedules'); }
    finally { setLoading(false); }
  }

  async function handleCreateSchedule() {
    if (!form.name) { toast.error('Schedule name required'); return; }
    try {
      const res = await fetch('/api/saas/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name, type: form.type, format: form.format, schedule: form.frequency,
          recipients: form.recipients.split(',').map((r) => r.trim()).filter(Boolean),
        }),
      });
      if (res.ok) { toast.success('Schedule created'); setCreateOpen(false); fetchSchedules(); }
    } catch { toast.error('Failed to create schedule'); }
  }

  async function handleDelete(id: string) {
    try {
      const res = await fetch(`/api/saas/reports/${id}`, { method: 'DELETE' });
      if (res.ok) { toast.success('Schedule deleted'); fetchSchedules(); }
    } catch { toast.error('Failed to delete'); }
  }

  async function handleSendNow(id: string) {
    try {
      const res = await fetch(`/api/saas/reports/${id}`, { method: 'GET' });
      if (res.ok) { toast.success('Report sent'); fetchSchedules(); }
    } catch { toast.error('Failed to send'); }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div><h2 className="text-lg font-semibold">Scheduled Reports</h2><p className="text-sm text-muted-foreground">Automated report delivery schedules</p></div>
        <Button onClick={() => setCreateOpen(true)} className="bg-emerald-600 hover:bg-emerald-700"><Plus className="size-4 mr-1" /> New Schedule</Button>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
          ) : schedules.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground">No scheduled reports</div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Report</TableHead>
                    <TableHead>Frequency</TableHead>
                    <TableHead>Recipients</TableHead>
                    <TableHead>Last Run</TableHead>
                    <TableHead>Next Run</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-[100px]" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {schedules.map((s) => (
                    <TableRow key={s.id}>
                      <TableCell className="font-medium">{s.name}</TableCell>
                      <TableCell><Badge className={SCHEDULE_BADGE[s.schedule || 'manual'] || ''}>{s.schedule || 'manual'}</Badge></TableCell>
                      <TableCell className="text-sm text-muted-foreground">{s.recipients?.length || 0} recipient{(s.recipients?.length || 0) !== 1 ? 's' : ''}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{s.lastGeneratedAt ? formatDate(s.lastGeneratedAt) : 'Never'}</TableCell>
                      <TableCell className="text-sm">{getNextRun(s.schedule)}</TableCell>
                      <TableCell><Badge className={s.isActive ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-gray-100 text-gray-700'}>{s.isActive ? 'Active' : 'Paused'}</Badge></TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="icon" className="size-8" onClick={() => handleSendNow(s.id)} title="Send Now"><Send className="size-4" /></Button>
                          <Button variant="ghost" size="icon" className="size-8 text-red-500" onClick={() => handleDelete(s.id)} title="Delete"><Trash2 className="size-4" /></Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {total > limit && (
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Showing {((page - 1) * limit) + 1}–{Math.min(page * limit, total)} of {total}</span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}><ChevronLeft className="size-4" /></Button>
            <Button variant="outline" size="sm" disabled={page * limit >= total} onClick={() => setPage(page + 1)}><ChevronRight className="size-4" /></Button>
          </div>
        </div>
      )}

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader><DialogTitle>Create Schedule</DialogTitle><DialogDescription>Set up automated report delivery</DialogDescription></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2"><Label>Schedule Name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Weekly Sales Summary" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Report Type</Label>
                <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="sales">Sales</SelectItem><SelectItem value="inventory">Inventory</SelectItem><SelectItem value="customer">Customer</SelectItem><SelectItem value="vendor">Vendor</SelectItem><SelectItem value="financial">Financial</SelectItem></SelectContent>
                </Select>
              </div>
              <div className="space-y-2"><Label>Frequency</Label>
                <Select value={form.frequency} onValueChange={(v) => setForm({ ...form, frequency: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="daily">Daily</SelectItem><SelectItem value="weekly">Weekly</SelectItem><SelectItem value="monthly">Monthly</SelectItem></SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2"><Label>Format</Label>
              <Select value={form.format} onValueChange={(v) => setForm({ ...form, format: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="csv">CSV</SelectItem><SelectItem value="xlsx">Excel</SelectItem><SelectItem value="pdf">PDF</SelectItem></SelectContent>
              </Select>
            </div>
            <div className="space-y-2"><Label>Recipients (comma-separated)</Label><Input value={form.recipients} onChange={(e) => setForm({ ...form, recipients: e.target.value })} placeholder="admin@shopbd.com" /></div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleCreateSchedule}>Create Schedule</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
