'use client';

import {
  Plus,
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
import { Textarea } from '@/components/ui/textarea';
import { formatRelativeTime } from './types';
import type { CrmActivity } from './types';

const TYPE_ICONS: Record<string, { icon: string; color: string }> = {
  email: { icon: '✉', color: 'bg-blue-100 text-blue-600 dark:bg-blue-950 dark:text-blue-300' },
  call: { icon: '📞', color: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300' },
  meeting: { icon: '🤝', color: 'bg-purple-100 text-purple-600 dark:bg-purple-950 dark:text-purple-300' },
  note: { icon: '📝', color: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300' },
  deal_update: { icon: '💰', color: 'bg-amber-100 text-amber-600 dark:bg-amber-950 dark:text-amber-300' },
  task_completed: { icon: '✅', color: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300' },
};

export function CrmActivities() {
  const [activities, setActivities] = useState<CrmActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [typeFilter, setTypeFilter] = useState('');
  const [form, setForm] = useState({ contactId: '', type: 'call', subject: '', description: '', outcome: '' });

  useEffect(() => { fetchActivities(); }, [typeFilter]);

  async function fetchActivities() {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: '50' });
      if (typeFilter) params.set('type', typeFilter);
      const res = await fetch(`/api/crm/activities?${params}`);
      if (res.ok) {
        const json = await res.json();
        setActivities(json.activities || json.data || []);
      }
    } catch { console.error('Failed to fetch activities'); }
    finally { setLoading(false); }
  }

  async function handleCreate() {
    if (!form.subject) { toast.error('Subject required'); return; }
    try {
      const res = await fetch('/api/crm/activities', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.ok) { toast.success('Activity logged'); setCreateOpen(false); fetchActivities(); }
    } catch { toast.error('Failed to log activity'); }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 flex-wrap">
        <Select value={typeFilter} onValueChange={(v) => { setTypeFilter(v === 'all' ? '' : v); }}>
          <SelectTrigger className="w-[140px]"><SelectValue placeholder="Type" /></SelectTrigger>
          <SelectContent><SelectItem value="all">All Types</SelectItem><SelectItem value="call">Calls</SelectItem><SelectItem value="email">Emails</SelectItem><SelectItem value="meeting">Meetings</SelectItem><SelectItem value="note">Notes</SelectItem></SelectContent>
        </Select>
        <Button onClick={() => setCreateOpen(true)} className="bg-emerald-600 hover:bg-emerald-700"><Plus className="size-4 mr-1" /> Log Activity</Button>
      </div>

      {loading ? (
        <div className="space-y-3">{Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-20 w-full" />)}</div>
      ) : activities.length === 0 ? (
        <div className="p-12 text-center text-muted-foreground">No activities logged yet</div>
      ) : (
        <div className="relative">
          <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-border" />
          <div className="space-y-4">
            {activities.map((act) => {
              const typeConfig = TYPE_ICONS[act.type] || TYPE_ICONS.note;
              return (
                <div key={act.id} className="relative flex gap-4 pl-2">
                  <div className={`size-10 rounded-full flex items-center justify-center shrink-0 z-10 ${typeConfig.color}`}>
                    <span className="text-sm">{typeConfig.icon}</span>
                  </div>
                  <Card className="flex-1">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium">{act.subject}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {act.contact ? `${act.contact.firstName} ${act.contact.lastName}` : ''} · {formatRelativeTime(act.createdAt)}
                          </p>
                        </div>
                        <Badge variant="outline" className="capitalize">{act.type.replace('_', ' ')}</Badge>
                      </div>
                      {act.description && <p className="text-sm text-muted-foreground mt-2">{act.description}</p>}
                      {act.outcome && <p className="text-xs mt-2"><span className="font-medium">Outcome:</span> {act.outcome}</p>}
                    </CardContent>
                  </Card>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader><DialogTitle>Log Activity</DialogTitle><DialogDescription>Record a new activity</DialogDescription></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Type</Label>
                <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="call">Call</SelectItem><SelectItem value="email">Email</SelectItem><SelectItem value="meeting">Meeting</SelectItem><SelectItem value="note">Note</SelectItem></SelectContent>
                </Select>
              </div>
              <div className="space-y-2"><Label>Outcome</Label>
                <Select value={form.outcome} onValueChange={(v) => setForm({ ...form, outcome: v })}>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent><SelectItem value="completed">Completed</SelectItem><SelectItem value="no_answer">No Answer</SelectItem><SelectItem value="left_voicemail">Left Voicemail</SelectItem><SelectItem value="rescheduled">Rescheduled</SelectItem></SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2"><Label>Subject</Label><Input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="Call with client about deal" /></div>
            <div className="space-y-2"><Label>Description</Label><Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="min-h-[80px]" /></div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleCreate}>Log Activity</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
