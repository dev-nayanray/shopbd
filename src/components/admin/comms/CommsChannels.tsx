'use client';

import { Plus, Search, Hash, Lock, Globe, Users, MessageSquare, Settings } from 'lucide-react';
import React, { useEffect, useState, useCallback } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { CHANNEL_TYPE_LABELS } from './types';
import type { Channel } from './types';

export function CommsChannels() {
  const [channels, setChannels] = useState<Channel[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showDialog, setShowDialog] = useState(false);
  const [form, setForm] = useState({ name: '', type: 'team', description: '', isPrivate: false });

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch(`/api/comms/channels?search=${search}`);
      if (res.ok) setChannels(await res.json());
    } catch { toast.error('Failed to fetch channels'); }
    finally { setLoading(false); }
  }, [search]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleCreate = async () => {
    try {
      const res = await fetch('/api/comms/channels', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        toast.success('Channel created');
        setShowDialog(false);
        setForm({ name: '', type: 'team', description: '', isPrivate: false });
        fetchData();
      }
    } catch { toast.error('Failed to create channel'); }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="relative max-w-md flex-1">
          <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
          <Input placeholder="Search channels..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-9" />
        </div>
        <Button onClick={() => setShowDialog(true)} className="gap-1.5"><Plus className="size-4" /> New Channel</Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {channels.map((ch) => (
          <Card key={ch.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2">
                  {ch.isPrivate ? <Lock className="size-4 text-amber-500" /> : <Globe className="size-4 text-emerald-500" />}
                  #{ch.name}
                </CardTitle>
                <Badge variant="outline" className="text-xs">{CHANNEL_TYPE_LABELS[ch.type] || ch.type}</Badge>
              </div>
              {ch.description && <CardDescription className="text-xs mt-1">{ch.description}</CardDescription>}
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><Users className="size-3" />{ch._count?.members ?? 0} members</span>
                <span className="flex items-center gap-1"><MessageSquare className="size-3" />{ch._count?.messages ?? 0} messages</span>
              </div>
              <div className="flex items-center gap-2 mt-3">
                <Badge variant="outline" className={`text-xs ${ch.isPrivate ? 'text-amber-600 border-amber-300' : 'text-emerald-600 border-emerald-300'}`}>
                  {ch.isPrivate ? 'Private' : 'Public'}
                </Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      {channels.length === 0 && (
        <Card><CardContent className="py-12 text-center text-muted-foreground">No channels found. Create one to get started.</CardContent></Card>
      )}

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>Create Channel</DialogTitle><DialogDescription>Add a new communication channel</DialogDescription></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2"><Label>Name</Label><Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="e.g., product-team" /></div>
            <div className="space-y-2">
              <Label>Type</Label>
              <Select value={form.type} onValueChange={(v) => setForm((f) => ({ ...f, type: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="team">Team</SelectItem>
                  <SelectItem value="department">Department</SelectItem>
                  <SelectItem value="project">Project</SelectItem>
                  <SelectItem value="direct">Direct</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2"><Label>Description</Label><Textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} placeholder="What is this channel about?" /></div>
            <div className="flex items-center gap-2"><Switch checked={form.isPrivate} onCheckedChange={(v) => setForm((f) => ({ ...f, isPrivate: v }))} /><Label>Private channel</Label></div>
            <Button onClick={handleCreate} className="w-full" disabled={!form.name}>Create Channel</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
