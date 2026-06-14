'use client';

import { Plus, Search, CheckCircle2, XCircle } from 'lucide-react';
import React, { useEffect, useState, useCallback } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { LEAVE_STATUS_COLORS } from './types';
import type { LeaveRequest } from './types';

const LEAVE_TYPES = ['annual', 'sick', 'maternity', 'paternity', 'unpaid', 'custom'];

export function HrmLeave() {
  const [requests, setRequests] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showDialog, setShowDialog] = useState(false);
  const [form, setForm] = useState({ employeeId: '', type: 'annual', startDate: new Date().toISOString().split('T')[0], endDate: '', totalDays: 1, reason: '' });

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch('/api/hrm/leave-requests');
      if (res.ok) {
        const json = await res.json();
        setRequests(json.requests || json.data || []);
      }
    } catch { toast.error('Failed to fetch leave requests'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const filtered = requests.filter((r) => {
    const name = r.employee ? `${r.employee.firstName} ${r.employee.lastName}` : r.employeeId;
    const matchSearch = name.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || r.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleCreate = async () => {
    try {
      const res = await fetch('/api/hrm/leave-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, startDate: new Date(form.startDate).toISOString(), endDate: new Date(form.endDate).toISOString() }),
      });
      if (res.ok) {
        toast.success('Leave request created');
        setShowDialog(false);
        fetchData();
      }
    } catch { toast.error('Failed to create request'); }
  };

  const handleAction = async (id: string, action: 'approved' | 'rejected') => {
    try {
      const res = await fetch('/api/hrm/leave-requests', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: action }),
      });
      if (res.ok) { toast.success(`Request ${action}`); fetchData(); }
    } catch { toast.error(`Failed to ${action} request`); }
  };

  if (loading) return <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12" />)}</div>;

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex gap-2 flex-1 max-w-lg">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
            <Input placeholder="Search requests..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-9" />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-32 h-9"><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button onClick={() => setShowDialog(true)} className="gap-1.5"><Plus className="size-4" /> New Request</Button>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Employee</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>From</TableHead>
              <TableHead>To</TableHead>
              <TableHead>Days</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((r) => (
              <TableRow key={r.id}>
                <TableCell className="font-medium">
                  {r.employee ? `${r.employee.firstName} ${r.employee.lastName}` : r.employeeId}
                </TableCell>
                <TableCell><Badge variant="outline" className="capitalize">{r.type}</Badge></TableCell>
                <TableCell className="text-sm">{new Date(r.startDate).toLocaleDateString()}</TableCell>
                <TableCell className="text-sm">{new Date(r.endDate).toLocaleDateString()}</TableCell>
                <TableCell>{r.totalDays}</TableCell>
                <TableCell><Badge className={LEAVE_STATUS_COLORS[r.status] || ''}>{r.status}</Badge></TableCell>
                <TableCell className="text-right">
                  {r.status === 'pending' && (
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" className="size-7" onClick={() => handleAction(r.id, 'approved')}><CheckCircle2 className="size-3.5 text-emerald-500" /></Button>
                      <Button variant="ghost" size="icon" className="size-7" onClick={() => handleAction(r.id, 'rejected')}><XCircle className="size-3.5 text-red-500" /></Button>
                    </div>
                  )}
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No leave requests found</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </Card>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>New Leave Request</DialogTitle><DialogDescription>Submit a new leave request</DialogDescription></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2"><Label>Employee ID</Label><Input value={form.employeeId} onChange={(e) => setForm((f) => ({ ...f, employeeId: e.target.value }))} placeholder="Employee reference" /></div>
            <div className="space-y-2"><Label>Leave Type</Label><Select value={form.type} onValueChange={(v) => setForm((f) => ({ ...f, type: v }))}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{LEAVE_TYPES.map((t) => <SelectItem key={t} value={t} className="capitalize">{t}</SelectItem>)}</SelectContent></Select></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Start Date</Label><Input type="date" value={form.startDate} onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))} /></div>
              <div className="space-y-2"><Label>End Date</Label><Input type="date" value={form.endDate} onChange={(e) => setForm((f) => ({ ...f, endDate: e.target.value }))} /></div>
            </div>
            <div className="space-y-2"><Label>Reason</Label><Textarea value={form.reason} onChange={(e) => setForm((f) => ({ ...f, reason: e.target.value }))} placeholder="Reason for leave" /></div>
            <Button onClick={handleCreate} className="w-full" disabled={!form.employeeId || !form.endDate}>Submit Request</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
