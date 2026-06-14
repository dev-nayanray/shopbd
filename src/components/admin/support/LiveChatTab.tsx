'use client';

import {
  MessageCircle,
  Send,
  Search,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { formatDateTime, getStatusColor } from '@/lib/utils-ecommerce';
import type { ChatConversation, ChatMessage } from './types';

const QUICK_REPLIES = [
  'Hi! How can I help you today?',
  'Let me check that for you.',
  'I\'ll escalate this to our team.',
  'Is there anything else I can help with?',
  'Thank you for your patience!',
];

export function LiveChatTab() {
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedConvo, setSelectedConvo] = useState<ChatConversation | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [replyText, setReplyText] = useState('');
  const [search, setSearch] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    fetchConversations();
  }, []);

  async function fetchConversations() {
    setLoading(true);
    try {
      const res = await fetch('/api/support/chat');
      if (res.ok) {
        const json = await res.json();
        setConversations(json.data || []);
      }
    } catch (error) {
      console.error('Failed to fetch chat conversations:', error);
    } finally {
      setLoading(false);
    }
  }

  async function selectConversation(convo: ChatConversation) {
    setSelectedConvo(convo);
    try {
      const res = await fetch(`/api/support/chat/${convo.id}/messages`);
      if (res.ok) {
        const json = await res.json();
        setMessages(json.data || []);
      }
    } catch {
      setMessages([]);
    }
  }

  async function sendMessage() {
    if (!selectedConvo || !replyText.trim()) return;
    setSending(true);
    try {
      const res = await fetch(`/api/support/chat/${selectedConvo.id}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: replyText, senderType: 'agent' }),
      });
      if (res.ok) {
        const json = await res.json();
        setMessages((prev) => [...prev, json.data]);
        setReplyText('');
        toast.success('Message sent');
      } else {
        toast.error('Failed to send message');
      }
    } catch {
      toast.error('Failed to send message');
    } finally {
      setSending(false);
    }
  }

  const filteredConvos = conversations.filter(
    (c) => !search || (c.user?.name || '').toLowerCase().includes(search.toLowerCase())
  );
  const unassigned = filteredConvos.filter((c) => !c.agentId);
  const active = filteredConvos.filter((c) => c.agentId && c.status === 'active');
  const resolved = filteredConvos.filter((c) => c.status === 'resolved');

  return (
    <div className="grid gap-4 lg:grid-cols-3" style={{ minHeight: '500px' }}>
      {/* Conversations List */}
      <Card className="lg:col-span-1 flex flex-col">
        <CardHeader className="p-3 pb-2">
          <CardTitle className="text-sm">Conversations</CardTitle>
          <div className="relative mt-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
            <Input placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-8 h-8 text-sm" />
          </div>
        </CardHeader>
        <CardContent className="p-0 flex-1 overflow-hidden">
          <ScrollArea className="h-[450px]">
            {loading ? (
              <div className="p-3 space-y-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-14 w-full" />
                ))}
              </div>
            ) : (
              <>
                {/* Unassigned Queue */}
                {unassigned.length > 0 && (
                  <div>
                    <div className="px-3 py-1.5 text-xs font-medium text-amber-600 bg-amber-50 dark:bg-amber-950/20">
                      Unassigned ({unassigned.length})
                    </div>
                    {unassigned.map((convo) => (
                      <div
                        key={convo.id}
                        className={`flex items-center gap-2 px-3 py-2 cursor-pointer hover:bg-muted/50 transition-colors border-b ${selectedConvo?.id === convo.id ? 'bg-emerald-50/50 dark:bg-emerald-950/10' : ''}`}
                        onClick={() => selectConversation(convo)}
                      >
                        <Avatar className="size-8">
                          <AvatarFallback className="text-xs">{convo.user?.name?.charAt(0) || 'U'}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{convo.user?.name || 'Unknown'}</p>
                          <p className="text-xs text-muted-foreground truncate">{convo.lastMessage || 'New conversation'}</p>
                        </div>
                        <div className="size-2 rounded-full bg-amber-500 shrink-0" />
                      </div>
                    ))}
                  </div>
                )}

                {/* Active */}
                <div>
                  <div className="px-3 py-1.5 text-xs font-medium text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20">
                    Active ({active.length})
                  </div>
                  {active.map((convo) => (
                    <div
                      key={convo.id}
                      className={`flex items-center gap-2 px-3 py-2 cursor-pointer hover:bg-muted/50 transition-colors border-b ${selectedConvo?.id === convo.id ? 'bg-emerald-50/50 dark:bg-emerald-950/10' : ''}`}
                      onClick={() => selectConversation(convo)}
                    >
                      <Avatar className="size-8">
                        <AvatarFallback className="text-xs">{convo.user?.name?.charAt(0) || 'U'}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{convo.user?.name || 'Unknown'}</p>
                        <p className="text-xs text-muted-foreground truncate">{convo.lastMessage || ''}</p>
                      </div>
                      <div className="size-2 rounded-full bg-emerald-500 shrink-0" />
                    </div>
                  ))}
                  {active.length === 0 && (
                    <p className="text-xs text-muted-foreground text-center py-2">No active chats</p>
                  )}
                </div>

                {/* Resolved */}
                {resolved.length > 0 && (
                  <div>
                    <div className="px-3 py-1.5 text-xs font-medium text-muted-foreground bg-muted/30">
                      Resolved ({resolved.length})
                    </div>
                    {resolved.map((convo) => (
                      <div
                        key={convo.id}
                        className={`flex items-center gap-2 px-3 py-2 cursor-pointer hover:bg-muted/50 transition-colors border-b opacity-60 ${selectedConvo?.id === convo.id ? 'bg-emerald-50/50' : ''}`}
                        onClick={() => selectConversation(convo)}
                      >
                        <Avatar className="size-8">
                          <AvatarFallback className="text-xs">{convo.user?.name?.charAt(0) || 'U'}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{convo.user?.name || 'Unknown'}</p>
                          <p className="text-xs text-muted-foreground truncate">{convo.lastMessage || ''}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Chat Interface */}
      <Card className="lg:col-span-2 flex flex-col">
        {selectedConvo ? (
          <>
            <CardHeader className="p-3 border-b">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Avatar className="size-8">
                    <AvatarFallback className="text-xs">{selectedConvo.user?.name?.charAt(0) || 'U'}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-medium">{selectedConvo.user?.name || 'Unknown'}</p>
                    <p className="text-xs text-muted-foreground">{selectedConvo.status === 'active' ? 'Online' : 'Offline'}</p>
                  </div>
                </div>
                <Badge variant="secondary" className={`text-xs capitalize ${getStatusColor(selectedConvo.status)}`}>{selectedConvo.status}</Badge>
              </div>
            </CardHeader>
            <CardContent className="p-0 flex-1 flex flex-col overflow-hidden">
              <ScrollArea className="flex-1 p-3 h-[320px]">
                {messages.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">No messages yet</p>
                ) : (
                  <div className="space-y-3">
                    {messages.map((msg) => (
                      <div key={msg.id} className={`flex ${msg.senderType === 'agent' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`flex gap-2 max-w-[75%] ${msg.senderType === 'agent' ? 'flex-row-reverse' : ''}`}>
                          <Avatar className="size-6 shrink-0">
                            <AvatarFallback className="text-xs">{msg.senderType === 'agent' ? 'A' : (selectedConvo.user?.name?.charAt(0) || 'U')}</AvatarFallback>
                          </Avatar>
                          <div className={`rounded-lg px-3 py-2 ${msg.senderType === 'agent' ? 'bg-emerald-600 text-white' : 'bg-muted'}`}>
                            <p className="text-sm">{msg.message}</p>
                            <p className={`text-xs mt-0.5 ${msg.senderType === 'agent' ? 'text-emerald-200' : 'text-muted-foreground'}`}>
                              {formatDateTime(msg.createdAt)}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </ScrollArea>

              {/* Quick Replies */}
              <div className="px-3 py-1.5 border-t">
                <div className="flex gap-1 overflow-x-auto pb-1">
                  {QUICK_REPLIES.map((reply, i) => (
                    <button
                      key={i}
                      className="text-xs px-2 py-1 rounded border hover:bg-muted/50 whitespace-nowrap transition-colors"
                      onClick={() => setReplyText(reply)}
                    >
                      {reply}
                    </button>
                  ))}
                </div>
              </div>

              {/* Message Input */}
              <div className="p-3 border-t">
                <div className="flex gap-2">
                  <Textarea
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Type your message..."
                    rows={2}
                    className="flex-1"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        sendMessage();
                      }
                    }}
                  />
                  <Button className="bg-emerald-600 hover:bg-emerald-700 self-end" onClick={sendMessage} disabled={!replyText.trim() || sending}>
                    <Send className="size-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
            <MessageCircle className="size-12 mb-3 opacity-20" />
            <p className="font-medium">No conversation selected</p>
            <p className="text-sm">Select a conversation from the list to start chatting</p>
          </div>
        )}
      </Card>
    </div>
  );
}
