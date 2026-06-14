'use client';

import { Search, Hash, Pin, Send, MessageSquare } from 'lucide-react';
import React, { useEffect, useState, useCallback } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import type { Channel, Message } from './types';

export function CommsMessages() {
  const [channels, setChannels] = useState<Channel[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedChannelId, setSelectedChannelId] = useState<string | null>(null);
  const [messageInput, setMessageInput] = useState('');
  const [search, setSearch] = useState('');
  const [pinnedOnly, setPinnedOnly] = useState(false);

  const fetchChannels = useCallback(async () => {
    try {
      const res = await fetch('/api/comms/channels');
      if (res.ok) setChannels(await res.json());
    } catch { toast.error('Failed to fetch channels'); }
    finally { setLoading(false); }
  }, []);

  const fetchMessages = useCallback(async (channelId: string) => {
    try {
      const res = await fetch(`/api/comms/channels/${channelId}/messages`);
      if (res.ok) setMessages(await res.json());
    } catch { toast.error('Failed to fetch messages'); }
  }, []);

  useEffect(() => { fetchChannels(); }, [fetchChannels]);

  const sendMessage = async () => {
    if (!selectedChannelId || !messageInput.trim()) return;
    try {
      const res = await fetch(`/api/comms/channels/${selectedChannelId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: messageInput, userId: 'admin' }),
      });
      if (res.ok) {
        setMessageInput('');
        fetchMessages(selectedChannelId);
      }
    } catch { toast.error('Failed to send message'); }
  };

  const filteredMessages = messages.filter((m) => {
    const matchSearch = m.content.toLowerCase().includes(search.toLowerCase());
    const matchPinned = !pinnedOnly || m.isPinned;
    return matchSearch && matchPinned;
  });

  const activityData = channels.slice(0, 6).map((ch) => ({
    name: ch.name.length > 10 ? ch.name.slice(0, 10) + '…' : ch.name,
    messages: ch._count?.messages ?? 0,
  }));

  if (loading) return <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12" />)}</div>;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-1">
          <CardHeader><CardTitle className="text-base">Activity per Channel</CardTitle></CardHeader>
          <CardContent>
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={activityData}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="messages" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Messages</CardTitle>
              <div className="flex gap-2">
                <Input placeholder="Search messages..." value={search} onChange={(e) => setSearch(e.target.value)} className="h-8 w-48" />
                <Button variant={pinnedOnly ? 'default' : 'outline'} size="sm" onClick={() => setPinnedOnly(!pinnedOnly)} className="gap-1">
                  <Pin className="size-3" /> Pinned
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {!selectedChannelId ? (
              <div className="text-center py-6">
                <MessageSquare className="size-10 mx-auto mb-3 text-muted-foreground/50" />
                <p className="text-muted-foreground mb-4">Select a channel to view messages</p>
                <div className="flex flex-wrap gap-2 justify-center">
                  {channels.map((ch) => (
                    <Button key={ch.id} variant="outline" size="sm" onClick={() => { setSelectedChannelId(ch.id); fetchMessages(ch.id); }}>
                      # {ch.name}
                    </Button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between mb-3">
                  <span className="font-medium flex items-center gap-1">
                    <Hash className="size-4" />
                    {channels.find((c) => c.id === selectedChannelId)?.name || 'Channel'}
                  </span>
                  <Button variant="ghost" size="sm" onClick={() => setSelectedChannelId(null)}>Back</Button>
                </div>
                <ScrollArea className="h-72 pr-4">
                  <div className="space-y-3">
                    {filteredMessages.map((msg) => (
                      <div key={msg.id} className={`flex gap-3 p-2 rounded-lg ${msg.isPinned ? 'bg-amber-50 dark:bg-amber-950/20' : 'hover:bg-muted/50'}`}>
                        <div className="size-8 rounded-full bg-emerald-100 dark:bg-emerald-900 flex items-center justify-center text-xs font-medium text-emerald-700 dark:text-emerald-300 shrink-0">
                          {msg.userId.slice(0, 2).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium">{msg.userId}</span>
                            <span className="text-xs text-muted-foreground">{new Date(msg.createdAt).toLocaleString()}</span>
                            {msg.isPinned && <Pin className="size-3 text-amber-500" />}
                          </div>
                          <p className="text-sm mt-0.5 break-words">{msg.content}</p>
                        </div>
                      </div>
                    ))}
                    {filteredMessages.length === 0 && <p className="text-center text-muted-foreground py-4">No messages found</p>}
                  </div>
                </ScrollArea>
                <Separator className="my-3" />
                <div className="flex gap-2">
                  <Input placeholder="Type a message..." value={messageInput} onChange={(e) => setMessageInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && sendMessage()} className="flex-1" />
                  <Button onClick={sendMessage} className="gap-1.5"><Send className="size-4" /></Button>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
