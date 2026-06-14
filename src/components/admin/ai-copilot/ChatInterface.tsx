'use client';

import {
  MessageSquare, Plus, Send, Bot, User, Sparkles,
  BarChart3, Package, Users, TrendingUp, ChevronRight,
  Loader2, Copy, RefreshCw, BookmarkPlus, X,
} from 'lucide-react';
import React, { useEffect, useState, useRef } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { Conversation, CopilotMessage } from './types';

const suggestedPrompts = [
  { icon: BarChart3, text: 'What were top selling products?' },
  { icon: TrendingUp, text: 'Show me revenue trend' },
  { icon: Users, text: 'Analyze customer churn' },
  { icon: Package, text: 'Which products need restocking?' },
];

export function ChatInterface() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConv, setActiveConv] = useState<string | null>(null);
  const [messages, setMessages] = useState<CopilotMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const endRef = useRef<HTMLDivElement>(null);

  const fetchConvs = async () => {
    try { const res = await fetch('/api/copilot/conversations'); const d = await res.json(); setConversations(d.conversations || []); }
    catch { toast.error('Failed to fetch conversations'); }
  };

  const fetchMsgs = async (id: string) => {
    try { const res = await fetch(`/api/copilot/conversations/${id}/messages`); const d = await res.json(); setMessages(d.messages || []); }
    catch { toast.error('Failed to fetch messages'); }
  };

  const createConv = async () => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/copilot/conversations', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'New Conversation', userId: 'admin' }),
      });
      const data = await res.json();
      setConversations([data, ...conversations]); setActiveConv(data.id); setMessages([]);
    } catch { toast.error('Failed to create conversation'); }
    finally { setIsLoading(false); }
  };

  const sendMessage = async () => {
    if (!input.trim()) return;
    if (!activeConv) { await createConv(); if (!activeConv) return; }
    const text = input; setInput(''); setIsSending(true);
    const temp: CopilotMessage = { id: 'temp-' + Date.now(), conversationId: activeConv!, role: 'user', content: text, insights: null, chartData: null, actions: null, createdAt: new Date().toISOString() };
    setMessages(prev => [...prev, temp]);
    try {
      const res = await fetch(`/api/copilot/conversations/${activeConv}/messages`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ content: text }),
      });
      const data = await res.json();
      setMessages(prev => [...prev.filter(m => m.id !== temp.id), data.userMessage, data.assistantMessage]);
      if (messages.length === 0) fetchConvs();
    } catch { toast.error('Failed to send message'); setMessages(prev => prev.filter(m => m.id !== temp.id)); }
    finally { setIsSending(false); }
  };

  const handleCopy = (c: string) => { navigator.clipboard.writeText(c); toast.success('Copied to clipboard'); };
  const handleRegenerate = () => { const prev = messages.filter(m => m.role === 'user').pop(); if (prev) setInput(prev.content); toast.info('Regenerating...'); };
  const handleSaveInsight = () => toast.success('Saved as insight');

  useEffect(() => { fetchConvs(); }, []);
  useEffect(() => { if (activeConv) fetchMsgs(activeConv); }, [activeConv]);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);
  useEffect(() => {
    if (conversations.length === 0 && !activeConv && !isLoading) createConv();
    else if (conversations.length > 0 && !activeConv) setActiveConv(conversations[0].id);
  }, [conversations]);

  return (
    <div className="flex h-[calc(100vh-10rem)] rounded-lg border overflow-hidden">
      {sidebarOpen && (
        <div className="w-56 border-r flex flex-col bg-muted/30 shrink-0">
          <div className="p-3 border-b">
            <Button className="w-full" size="sm" onClick={createConv} disabled={isLoading}><Plus className="size-4 mr-1" /> New Chat</Button>
          </div>
          <ScrollArea className="flex-1">
            <div className="p-2 space-y-1">
              {conversations.map(c => (
                <button key={c.id} onClick={() => setActiveConv(c.id)}
                  className={`w-full text-left p-2.5 rounded-lg text-sm transition-colors ${activeConv === c.id ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300' : 'hover:bg-muted'}`}>
                  <div className="flex items-center gap-2"><MessageSquare className="size-3.5 shrink-0" /><span className="truncate text-xs">{c.title || 'Untitled'}</span></div>
                </button>
              ))}
            </div>
          </ScrollArea>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <div className="p-3 border-b flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" className="md:hidden" onClick={() => setSidebarOpen(!sidebarOpen)}>
              {sidebarOpen ? <X className="size-4" /> : <MessageSquare className="size-4" />}
            </Button>
            <div className="p-1.5 rounded-lg bg-emerald-100 dark:bg-emerald-950/30"><Bot className="size-4 text-emerald-600" /></div>
            <div><h2 className="text-sm font-semibold">ShopBD AI Copilot</h2><p className="text-xs text-muted-foreground">Your business intelligence assistant</p></div>
          </div>
        </div>

        <ScrollArea className="flex-1 p-4">
          <div className="max-w-3xl mx-auto space-y-4">
            {messages.length === 0 && (
              <div className="text-center py-12">
                <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-emerald-50 dark:bg-emerald-950/30"><Sparkles className="size-8 text-emerald-600" /></div>
                <h3 className="text-lg font-semibold mb-2">Welcome to AI Copilot</h3>
                <p className="text-muted-foreground mb-6">Ask me anything about your business data</p>
                <div className="grid grid-cols-2 gap-3 max-w-md mx-auto">
                  {suggestedPrompts.map((p, i) => (
                    <button key={i} onClick={() => setInput(p.text)} className="flex items-center gap-2 p-3 rounded-lg border hover:bg-muted transition-colors text-left">
                      <p.icon className="size-4 text-emerald-600 shrink-0" /><span className="text-sm">{p.text}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map(msg => (
              <div key={msg.id} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                {msg.role === 'assistant' && <div className="shrink-0 p-2 rounded-lg bg-emerald-100 dark:bg-emerald-950/30 h-fit"><Bot className="size-4 text-emerald-600" /></div>}
                <div className={`max-w-[80%] rounded-lg p-3 ${msg.role === 'user' ? 'bg-emerald-600 text-white' : 'bg-muted'}`}>
                  <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                  {msg.role === 'assistant' && msg.actions && (
                    <div className="mt-2 pt-2 border-t border-border">
                      <p className="text-xs font-medium text-muted-foreground mb-1">Suggested Actions:</p>
                      {(() => { try { const a = JSON.parse(msg.actions); return Array.isArray(a) ? a.map((s: string, i: number) => <div key={i} className="text-xs text-emerald-600 flex items-center gap-1"><ChevronRight className="size-3" />{s}</div>) : null; } catch { return null; } })()}
                    </div>
                  )}
                  {msg.role === 'assistant' && (
                    <div className="mt-2 pt-1 flex items-center gap-1">
                      <Button variant="ghost" size="sm" className="h-6 px-1.5" onClick={() => handleCopy(msg.content)}><Copy className="size-3" /></Button>
                      <Button variant="ghost" size="sm" className="h-6 px-1.5" onClick={handleRegenerate}><RefreshCw className="size-3" /></Button>
                      <Button variant="ghost" size="sm" className="h-6 px-1.5" onClick={handleSaveInsight}><BookmarkPlus className="size-3" /></Button>
                    </div>
                  )}
                  <p className={`text-xs mt-1 ${msg.role === 'user' ? 'text-emerald-200' : 'text-muted-foreground'}`}>{new Date(msg.createdAt).toLocaleTimeString()}</p>
                </div>
                {msg.role === 'user' && <div className="shrink-0 p-2 rounded-lg bg-muted h-fit"><User className="size-4" /></div>}
              </div>
            ))}

            {isSending && (
              <div className="flex gap-3">
                <div className="shrink-0 p-2 rounded-lg bg-emerald-100 dark:bg-emerald-950/30 h-fit"><Bot className="size-4 text-emerald-600" /></div>
                <div className="bg-muted rounded-lg p-3"><div className="flex items-center gap-2"><Loader2 className="size-4 animate-spin text-emerald-600" /><span className="text-sm text-muted-foreground">Analyzing...</span></div></div>
              </div>
            )}
            <div ref={endRef} />
          </div>
        </ScrollArea>

        <div className="p-3 border-t">
          <div className="max-w-3xl mx-auto flex gap-2">
            <Input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }} placeholder="Ask about your business data..." disabled={isSending} className="flex-1" />
            <Button onClick={sendMessage} disabled={isSending || !input.trim()}>{isSending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}</Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ChatInterface;
