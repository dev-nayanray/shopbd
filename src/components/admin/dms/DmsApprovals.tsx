'use client';

import { Search, CheckCircle2, XCircle, Clock } from 'lucide-react';
import React, { useEffect, useState, useCallback } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { APPROVAL_STATUS_COLORS } from './types';
import type { DmsApproval } from './types';

export function DmsApprovals() {
  const [approvals, setApprovals] = useState<DmsApproval[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showDialog, setShowDialog] = useState<DmsApproval | null>(null);
  const [comment, setComment] = useState('');

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch('/api/dms/files');
      if (res.ok) {
        const json = await res.json();
        const files = json.files || json.data || [];
        const allApprovals: DmsApproval[] = [];
        for (const file of files) {
          if (file.approvals) {
            allApprovals.push(...file.approvals.map((a: DmsApproval) => ({ ...a, file: { id: file.id, name: file.name, originalName: file.originalName } })));
          }
        }
        setApprovals(allApprovals);
      }
    } catch { toast.error('Failed to fetch approvals'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const filtered = approvals.filter((a) => {
    const matchSearch = (a.file?.name || '').toLowerCase().includes(search.toLowerCase()) || (a.requestedBy || '').toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || a.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleAction = async (approval: DmsApproval, action: 'approved' | 'rejected') => {
    try {
      const res = await fetch(`/api/dms/files/${approval.fileId}/approvals`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: approval.id, status: action, comment }),
      });
      if (res.ok) {
        toast.success(`Request ${action}`);
        setShowDialog(null);
        setComment('');
        fetchData();
      }
    } catch { toast.error(`Failed to ${action} request`); }
  };

  const pendingCount = approvals.filter((a) => a.status === 'pending').length;
  const approvedCount = approvals.filter((a) => a.status === 'approved').length;

  if (loading) return <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12" />)}</div>;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-xs text-muted-foreground">Pending</p>
            <p className="text-2xl font-bold text-amber-600">{pendingCount}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-xs text-muted-foreground">Approved</p>
            <p className="text-2xl font-bold text-emerald-600">{approvedCount}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-xs text-muted-foreground">Total</p>
            <p className="text-2xl font-bold">{approvals.length}</p>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        <div className="relative max-w-md flex-1">
          <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
          <Input placeholder="Search approvals..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-9" />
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

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Document</TableHead>
              <TableHead>Requested By</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((a) => (
              <TableRow key={a.id}>
                <TableCell className="font-medium">{a.file?.originalName || a.file?.name || a.fileId}</TableCell>
                <TableCell className="text-sm">{a.requestedBy || '—'}</TableCell>
                <TableCell className="text-sm text-muted-foreground">{new Date(a.createdAt).toLocaleDateString()}</TableCell>
                <TableCell><Badge className={APPROVAL_STATUS_COLORS[a.status] || ''}>{a.status}</Badge></TableCell>
                <TableCell className="text-right">
                  {a.status === 'pending' && (
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" className="size-7" onClick={() => handleAction(a, 'approved')}><CheckCircle2 className="size-3.5 text-emerald-500" /></Button>
                      <Button variant="ghost" size="icon" className="size-7" onClick={() => handleAction(a, 'rejected')}><XCircle className="size-3.5 text-red-500" /></Button>
                    </div>
                  )}
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No approvals found</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </Card>

      <Dialog open={!!showDialog} onOpenChange={() => setShowDialog(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Review Approval</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <p className="text-sm">Document: <span className="font-medium">{showDialog?.file?.originalName}</span></p>
            <div className="space-y-2"><Label>Comment</Label><Textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Add a comment..." /></div>
            <div className="flex gap-2">
              <Button className="flex-1 gap-1.5" onClick={() => showDialog && handleAction(showDialog, 'approved')}><CheckCircle2 className="size-4" /> Approve</Button>
              <Button variant="destructive" className="flex-1 gap-1.5" onClick={() => showDialog && handleAction(showDialog, 'rejected')}><XCircle className="size-4" /> Reject</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
