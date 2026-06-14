'use client';

import { Hash, MessageSquare, Video, Megaphone, Clock } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDateTime, timeAgo } from '@/lib/utils-ecommerce';
import type { Channel, Meeting, Announcement } from './types';

export function CommsOverview() {
  const [loading, setLoading] = useState(true);
  const [channels, setChannels] = useState<Channel[]>([]);
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);

  useEffect(() => { fetchOverview(); }, []);

  async function fetchOverview() {
    setLoading(true);
    try {
      const [chRes, mtRes, annRes] = await Promise.allSettled([
        fetch('/api/comms/channels'),
        fetch('/api/comms/meetings'),
        fetch('/api/comms/announcements'),
      ]);

      if (chRes.status === 'fulfilled' && chRes.value.ok) setChannels(await chRes.value.json());
      if (mtRes.status === 'fulfilled' && mtRes.value.ok) setMeetings(await mtRes.value.json());
      if (annRes.status === 'fulfilled' && annRes.value.ok) setAnnouncements(await annRes.value.json());
    } catch { console.error('Failed to fetch comms overview'); }
    finally { setLoading(false); }
  }

  if (loading) return <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-32" />)}</div>;

  const totalMessages = channels.reduce((s, c) => s + (c._count?.messages ?? 0), 0);
  const upcomingMeetings = meetings.filter((m) => m.status === 'scheduled' || m.status === 'live');

  const metrics = [
    { label: 'Active Channels', value: channels.length, icon: Hash, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-950/30' },
    { label: 'Messages Today', value: totalMessages, icon: MessageSquare, color: 'text-cyan-600', bg: 'bg-cyan-50 dark:bg-cyan-950/30' },
    { label: 'Upcoming Meetings', value: upcomingMeetings.length, icon: Video, color: 'text-purple-600', bg: 'bg-purple-50 dark:bg-purple-950/30' },
    { label: 'Announcements', value: announcements.length, icon: Megaphone, color: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-950/30' },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m) => (
          <Card key={m.label}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">{m.label}</span>
                <div className={`size-8 rounded-lg ${m.bg} flex items-center justify-center`}>
                  <m.icon className={`size-4 ${m.color}`} />
                </div>
              </div>
              <div className="text-2xl font-bold">{m.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Video className="size-4" />Upcoming Meetings</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {upcomingMeetings.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">No upcoming meetings</p>
            ) : (
              upcomingMeetings.slice(0, 5).map((m) => (
                <div key={m.id} className="flex items-center justify-between p-3 rounded-lg border">
                  <div className="flex items-center gap-3">
                    <div className="size-8 rounded bg-emerald-100 dark:bg-emerald-900 flex items-center justify-center">
                      <Video className="size-4 text-emerald-700 dark:text-emerald-300" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{m.title}</p>
                      <p className="text-xs text-muted-foreground">{m.hostId}</p>
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground">{timeAgo(m.createdAt)}</span>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Hash className="size-4" />Active Channels</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {channels.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">No channels</p>
            ) : (
              channels.slice(0, 5).map((ch) => (
                <div key={ch.id} className="flex items-center justify-between p-3 rounded-lg border">
                  <div className="flex items-center gap-3">
                    <div className="size-8 rounded bg-cyan-100 dark:bg-cyan-900 flex items-center justify-center">
                      <Hash className="size-4 text-cyan-700 dark:text-cyan-300" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">#{ch.name}</p>
                      <p className="text-xs text-muted-foreground">{ch._count?.members ?? 0} members</p>
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground">{ch._count?.messages ?? 0} messages</span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
