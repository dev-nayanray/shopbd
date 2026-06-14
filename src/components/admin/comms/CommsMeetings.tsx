'use client';

import { Plus, Search, Video, Clock, Users } from 'lucide-react';
import React, { useEffect, useState, useCallback } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { MEETING_STATUS_COLORS } from './types';
import type { Meeting } from './types';

export function CommsMeetings() {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showDialog, setShowDialog] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', meetingUrl: '', hostId: 'admin' });

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch('/api/comms/meetings');
      if (res.ok) setMeetings(await res.json());
    } catch { toast.error('Failed to fetch meetings'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const filtered = meetings.filter((m) => m.title.toLowerCase().includes(search.toLowerCase()));

  const handleCreate = async () => {
    try {
      const res = await fetch('/api/comms/meetings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        toast.success('Meeting scheduled');
        setShowDialog(false);
        setForm({ title: '', description: '', meetingUrl: '', hostId: 'admin' });
        fetchData();
      }
    } catch { toast.error('Failed to create meeting'); }
  };

  const getDuration = (started: string | null, ended: string | null) => {
    if (!started || !ended) return '—';
    const mins = Math.round((new Date(ended).getTime() - new Date(started).getTime()) / 60000);
    return `${mins}m`;
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="relative max-w-md flex-1">
          <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
          <Input placeholder="Search meetings..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-9" />
        </div>
        <Button onClick={() => setShowDialog(true)} className="gap-1.5"><Plus className="size-4" /> Schedule Meeting</Button>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Host</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Started</TableHead>
              <TableHead>Duration</TableHead>
              <TableHead>Created</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((m) => (
              <TableRow key={m.id}>
                <TableCell className="font-medium">
                  <div className="flex items-center gap-2">
                    <Video className="size-4 text-emerald-500" />
                    <div>
                      <p>{m.title}</p>
                      {m.description && <p className="text-xs text-muted-foreground">{m.description}</p>}
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-sm">{m.hostId}</TableCell>
                <TableCell><Badge className={MEETING_STATUS_COLORS[m.status] || ''}>{m.status}</Badge></TableCell>
                <TableCell className="text-sm text-muted-foreground">{m.startedAt ? new Date(m.startedAt).toLocaleString() : '—'}</TableCell>
                <TableCell className="text-sm">{getDuration(m.startedAt, m.endedAt)}</TableCell>
                <TableCell className="text-sm text-muted-foreground">{new Date(m.createdAt).toLocaleDateString()}</TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No meetings found</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </Card>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>Schedule Meeting</DialogTitle><DialogDescription>Create a new video meeting</DialogDescription></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2"><Label>Title</Label><Input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} placeholder="e.g., Sprint Review" /></div>
            <div className="space-y-2"><Label>Description</Label><Textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} placeholder="Meeting agenda" /></div>
            <div className="space-y-2"><Label>Meeting URL</Label><Input value={form.meetingUrl} onChange={(e) => setForm((f) => ({ ...f, meetingUrl: e.target.value }))} placeholder="https://meet.example.com/..." /></div>
            <Button onClick={handleCreate} className="w-full" disabled={!form.title}>Schedule Meeting</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
