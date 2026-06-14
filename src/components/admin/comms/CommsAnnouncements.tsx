'use client';

import { Plus, Search, Pin, Clock, AlertCircle, Eye } from 'lucide-react';
import React, { useEffect, useState, useCallback } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { PRIORITY_COLORS } from './types';
import type { Announcement } from './types';

export function CommsAnnouncements() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showDialog, setShowDialog] = useState(false);
  const [form, setForm] = useState({ title: '', content: '', priority: 'normal', targetAudience: '', authorId: 'admin' });

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch('/api/comms/announcements');
      if (res.ok) setAnnouncements(await res.json());
    } catch { toast.error('Failed to fetch announcements'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const filtered = announcements.filter((a) => a.title.toLowerCase().includes(search.toLowerCase()));

  const handleCreate = async () => {
    try {
      const res = await fetch('/api/comms/announcements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, targetAudience: form.targetAudience ? JSON.stringify({ target: form.targetAudience }) : null }),
      });
      if (res.ok) {
        toast.success('Announcement created');
        setShowDialog(false);
        setForm({ title: '', content: '', priority: 'normal', targetAudience: '', authorId: 'admin' });
        fetchData();
      }
    } catch { toast.error('Failed to create announcement'); }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="relative max-w-md flex-1">
          <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
          <Input placeholder="Search announcements..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-9" />
        </div>
        <Button onClick={() => setShowDialog(true)} className="gap-1.5"><Plus className="size-4" /> New Announcement</Button>
      </div>

      <div className="space-y-3">
        {filtered.map((a) => (
          <Card key={a.id} className={a.isPinned ? 'border-amber-300 dark:border-amber-700' : ''}>
            <CardHeader className="pb-2">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  {a.isPinned && <Pin className="size-4 text-amber-500" />}
                  <CardTitle className="text-base">{a.title}</CardTitle>
                </div>
                <Badge className={PRIORITY_COLORS[a.priority] || ''}>{a.priority}</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">{a.content}</p>
              <div className="flex items-center gap-3 mt-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><Clock className="size-3" />{new Date(a.createdAt).toLocaleString()}</span>
                {a.targetAudience && <span className="flex items-center gap-1"><Eye className="size-3" />{a.targetAudience}</span>}
                {a.expiresAt && <span className="flex items-center gap-1"><AlertCircle className="size-3" />Expires {new Date(a.expiresAt).toLocaleDateString()}</span>}
              </div>
            </CardContent>
          </Card>
        ))}
        {filtered.length === 0 && (
          <Card><CardContent className="py-12 text-center text-muted-foreground">No announcements yet</CardContent></Card>
        )}
      </div>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>Create Announcement</DialogTitle><DialogDescription>Broadcast a message to your team</DialogDescription></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2"><Label>Title</Label><Input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} placeholder="e.g., System Maintenance" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Priority</Label>
                <Select value={form.priority} onValueChange={(v) => setForm((f) => ({ ...f, priority: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="normal">Normal</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2"><Label>Target Audience</Label><Input value={form.targetAudience} onChange={(e) => setForm((f) => ({ ...f, targetAudience: e.target.value }))} placeholder="e.g., All, Engineering" /></div>
            </div>
            <div className="space-y-2"><Label>Content</Label><Textarea value={form.content} onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))} placeholder="Announcement details..." rows={4} /></div>
            <Button onClick={handleCreate} className="w-full" disabled={!form.title || !form.content}>Create Announcement</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
