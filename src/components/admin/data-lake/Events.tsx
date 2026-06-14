'use client';

import { Plus, RefreshCw, Database } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { EVENT_TYPE_COLORS } from './types';
import type { EventStreamItem } from './types';

export function Events() {
  const [events, setEvents] = useState<EventStreamItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [eventTypeFilter, setEventTypeFilter] = useState('all');
  const [sourceFilter, setSourceFilter] = useState('all');
  const [showDialog, setShowDialog] = useState(false);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (eventTypeFilter !== 'all') params.set('eventType', eventTypeFilter);
      if (sourceFilter !== 'all') params.set('source', sourceFilter);
      params.set('limit', '50');
      const res = await fetch(`/api/data-lake/events?${params}`);
      const data = await res.json();
      setEvents(data.events || data.data || []);
    } catch { toast.error('Failed to fetch events'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchEvents(); }, []);

  const handleIngest = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    try {
      const res = await fetch('/api/data-lake/events', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventType: form.get('eventType'), payload: form.get('payload'),
          source: form.get('source') || undefined, entityId: form.get('entityId') || undefined,
        }),
      });
      if (res.ok) { toast.success('Event ingested'); setShowDialog(false); fetchEvents(); }
      else toast.error('Failed to ingest event');
    } catch { toast.error('Failed to ingest event'); }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex gap-2 flex-wrap">
          <Select value={eventTypeFilter} onValueChange={setEventTypeFilter}>
            <SelectTrigger className="w-[160px]"><SelectValue placeholder="Event Type" /></SelectTrigger>
            <SelectContent><SelectItem value="all">All Types</SelectItem><SelectItem value="page_view">Page View</SelectItem><SelectItem value="add_to_cart">Add to Cart</SelectItem><SelectItem value="purchase">Purchase</SelectItem><SelectItem value="search">Search</SelectItem><SelectItem value="signup">Signup</SelectItem></SelectContent>
          </Select>
          <Select value={sourceFilter} onValueChange={setSourceFilter}>
            <SelectTrigger className="w-[140px]"><SelectValue placeholder="Source" /></SelectTrigger>
            <SelectContent><SelectItem value="all">All Sources</SelectItem><SelectItem value="web">Web</SelectItem><SelectItem value="mobile">Mobile</SelectItem><SelectItem value="pos">POS</SelectItem><SelectItem value="api">API</SelectItem></SelectContent>
          </Select>
          <Button variant="outline" size="sm" onClick={fetchEvents}><RefreshCw className="mr-1 size-3.5" />Refresh</Button>
        </div>
        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogTrigger asChild><Button size="sm"><Plus className="mr-1 size-3.5" />Ingest Event</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Ingest Event</DialogTitle></DialogHeader>
            <form onSubmit={handleIngest} className="space-y-4">
              <div><Label>Event Type *</Label><Input name="eventType" placeholder="e.g. page_view" required /></div>
              <div><Label>Source</Label><Select name="source"><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger><SelectContent><SelectItem value="web">Web</SelectItem><SelectItem value="mobile">Mobile</SelectItem><SelectItem value="pos">POS</SelectItem><SelectItem value="api">API</SelectItem></SelectContent></Select></div>
              <div><Label>Entity ID</Label><Input name="entityId" placeholder="e.g. product id" /></div>
              <div><Label>Payload (JSON) *</Label><Textarea name="payload" placeholder='{"key": "value"}' rows={4} required /></div>
              <Button type="submit" className="w-full">Ingest Event</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-base">Event Stream</CardTitle></CardHeader>
        <CardContent className="p-0">
          <ScrollArea className="max-h-96">
            {loading ? <div className="p-4 space-y-2">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
            : events.length === 0 ? <div className="p-8 text-center text-muted-foreground"><Database className="mx-auto mb-2 size-8 opacity-50" /><p>No events found</p></div>
            : (
              <Table>
                <TableHeader><TableRow><TableHead>Type</TableHead><TableHead>Source</TableHead><TableHead>Entity</TableHead><TableHead>Timestamp</TableHead></TableRow></TableHeader>
                <TableBody>
                  {events.map(event => (
                    <TableRow key={event.id}>
                      <TableCell><Badge variant="secondary" className={EVENT_TYPE_COLORS[event.eventType] || ''}>{event.eventType}</Badge></TableCell>
                      <TableCell className="text-sm">{event.source || '-'}</TableCell>
                      <TableCell className="text-sm font-mono">{event.entityId?.substring(0, 8) || '-'}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{new Date(event.timestamp).toLocaleString()}</TableCell>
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
