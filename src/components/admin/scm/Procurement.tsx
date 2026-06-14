'use client';

import { FileText, Plus, RefreshCw } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { PROCUREMENT_STATUS_COLORS, PROCUREMENT_TYPE_COLORS } from './types';
import type { ProcurementRequest } from './types';

export function Procurement() {
  const [requests, setRequests] = useState<ProcurementRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDialog, setShowDialog] = useState(false);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/scm/procurement?limit=100');
      const data = await res.json();
      setRequests(data.requests || data.data || []);
    } catch { toast.error('Failed to fetch procurement requests'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchRequests(); }, []);

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    try {
      const res = await fetch('/api/scm/procurement', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: form.get('type') || 'reorder',
          priority: form.get('priority') || 'normal',
          notes: form.get('notes') || undefined,
        }),
      });
      if (res.ok) { toast.success('Procurement request created'); setShowDialog(false); fetchRequests(); }
      else toast.error('Failed to create request');
    } catch { toast.error('Failed to create request'); }
  };

  const handleApprove = async (id: string) => {
    try {
      const res = await fetch(`/api/scm/procurement?id=${id}`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'approved' }),
      });
      if (res.ok) { toast.success('Request approved'); fetchRequests(); }
      else toast.error('Failed to approve');
    } catch { toast.error('Failed to approve'); }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Procurement Requests</h3>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={fetchRequests}><RefreshCw className="mr-1 size-3.5" />Refresh</Button>
          <Dialog open={showDialog} onOpenChange={setShowDialog}>
            <DialogTrigger asChild><Button size="sm"><Plus className="mr-1 size-3.5" />New Request</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Create Procurement Request</DialogTitle></DialogHeader>
              <form onSubmit={handleCreate} className="space-y-4">
                <div><Label>Type</Label><Select name="type"><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="reorder">Reorder</SelectItem><SelectItem value="new_product">New Product</SelectItem><SelectItem value="emergency">Emergency</SelectItem></SelectContent></Select></div>
                <div><Label>Priority</Label><Select name="priority"><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="low">Low</SelectItem><SelectItem value="normal">Normal</SelectItem><SelectItem value="high">High</SelectItem><SelectItem value="critical">Critical</SelectItem></SelectContent></Select></div>
                <div><Label>Notes</Label><Textarea name="notes" placeholder="Request details..." rows={3} /></div>
                <Button type="submit" className="w-full"><FileText className="mr-1 size-4" />Create Request</Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total', value: requests.length, color: 'text-emerald-600' },
          { label: 'Draft', value: requests.filter(r => r.status === 'draft').length, color: 'text-gray-600' },
          { label: 'Submitted', value: requests.filter(r => r.status === 'submitted').length, color: 'text-blue-600' },
          { label: 'Approved', value: requests.filter(r => r.status === 'approved').length, color: 'text-teal-600' },
        ].map(s => <Card key={s.label}><CardContent className="p-4"><p className={`text-2xl font-bold ${s.color}`}>{s.value}</p><p className="text-xs text-muted-foreground">{s.label}</p></CardContent></Card>)}
      </div>

      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-base">Requests</CardTitle></CardHeader>
        <CardContent className="p-0">
          <ScrollArea className="max-h-96">
            {loading ? <div className="p-4 space-y-2">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
            : requests.length === 0 ? <div className="p-8 text-center text-muted-foreground"><FileText className="mx-auto mb-2 size-8 opacity-50" /><p>No procurement requests</p></div>
            : (
              <Table>
                <TableHeader><TableRow><TableHead>ID</TableHead><TableHead>Type</TableHead><TableHead>Priority</TableHead><TableHead>Amount</TableHead><TableHead>Status</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader>
                <TableBody>
                  {requests.map(r => (
                    <TableRow key={r.id}>
                      <TableCell className="font-mono text-xs">{r.id.substring(0, 8)}</TableCell>
                      <TableCell><Badge className={PROCUREMENT_TYPE_COLORS[r.type] || ''}>{r.type.replace('_', ' ')}</Badge></TableCell>
                      <TableCell><Badge variant="secondary">{r.priority}</Badge></TableCell>
                      <TableCell className="font-medium">৳{r.totalAmount.toLocaleString()}</TableCell>
                      <TableCell><Badge className={PROCUREMENT_STATUS_COLORS[r.status] || ''}>{r.status}</Badge></TableCell>
                      <TableCell>{r.status === 'submitted' && <Button variant="outline" size="sm" onClick={() => handleApprove(r.id)}>Approve</Button>}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}
