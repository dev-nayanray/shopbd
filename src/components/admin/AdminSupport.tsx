'use client';

import React, { useEffect, useState } from 'react';
import {
  Headphones,
  Ticket,
  HelpCircle,
  BookOpen,
  MessageCircle,
  Plus,
  Eye,
  Reply,
  ChevronLeft,
  ChevronRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  Search,
  Send,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { formatDate, formatDateTime, getStatusColor } from '@/lib/utils-ecommerce';
import { toast } from 'sonner';
import type { SupportTicket, Faq, KnowledgeBaseArticle } from '@/types';

type SupportTab = 'tickets' | 'faq' | 'knowledge-base' | 'chat';

export function AdminSupport() {
  const [activeTab, setActiveTab] = useState<SupportTab>('tickets');
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [faqs, setFaqs] = useState<Faq[]>([]);
  const [articles, setArticles] = useState<KnowledgeBaseArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [ticketDetailOpen, setTicketDetailOpen] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [faqForm, setFaqForm] = useState({ question: '', answer: '', category: '', sortOrder: '0' });
  const [kbForm, setKbForm] = useState({ title: '', content: '', category: '', tags: '' });
  const limit = 10;

  useEffect(() => {
    if (activeTab === 'tickets') fetchTickets();
    else if (activeTab === 'faq') fetchFaqs();
    else if (activeTab === 'knowledge-base') fetchArticles();
  }, [activeTab, page, statusFilter]);

  async function fetchTickets() {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        ...(statusFilter !== 'all' && { status: statusFilter }),
      });
      const res = await fetch(`/api/support/tickets?${params}`);
      if (res.ok) {
        const json = await res.json();
        setTickets(json.data || json.tickets || []);
        setTotal(json.pagination?.total || 0);
      }
    } catch (error) {
      console.error('Failed to fetch tickets:', error);
    } finally {
      setLoading(false);
    }
  }

  async function fetchFaqs() {
    setLoading(true);
    try {
      const res = await fetch('/api/support/faq?limit=50');
      if (res.ok) {
        const json = await res.json();
        setFaqs(json.data || json.faqs || []);
      }
    } catch (error) {
      console.error('Failed to fetch FAQs:', error);
    } finally {
      setLoading(false);
    }
  }

  async function fetchArticles() {
    setLoading(true);
    try {
      const res = await fetch('/api/support/knowledge-base?limit=50');
      if (res.ok) {
        const json = await res.json();
        setArticles(json.data || json.articles || []);
      }
    } catch (error) {
      console.error('Failed to fetch articles:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleReply() {
    if (!selectedTicket || !replyText.trim()) {
      toast.error('Please enter a reply');
      return;
    }
    try {
      const res = await fetch(`/api/support/tickets/${selectedTicket.id}/replies`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: replyText, isAdmin: true }),
      });
      if (res.ok) {
        toast.success('Reply sent successfully');
        setReplyText('');
        fetchTickets();
        // Refresh selected ticket
        const detailRes = await fetch(`/api/support/tickets/${selectedTicket.id}`);
        if (detailRes.ok) {
          const json = await detailRes.json();
          setSelectedTicket(json.data || json);
        }
      } else {
        toast.error('Failed to send reply');
      }
    } catch {
      toast.error('Failed to send reply');
    }
  }

  async function handleUpdateTicketStatus(ticketId: string, status: string) {
    try {
      const res = await fetch(`/api/support/tickets/${ticketId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        toast.success(`Ticket ${status}`);
        fetchTickets();
        if (selectedTicket?.id === ticketId) {
          setSelectedTicket({ ...selectedTicket, status });
        }
      } else {
        toast.error('Failed to update ticket');
      }
    } catch {
      toast.error('Failed to update ticket');
    }
  }

  async function handleCreateFaq() {
    if (!faqForm.question || !faqForm.answer) {
      toast.error('Question and answer are required');
      return;
    }
    try {
      const res = await fetch('/api/support/faq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: faqForm.question,
          answer: faqForm.answer,
          category: faqForm.category || null,
          sortOrder: parseInt(faqForm.sortOrder) || 0,
        }),
      });
      if (res.ok) {
        toast.success('FAQ created successfully');
        setDialogOpen(false);
        setFaqForm({ question: '', answer: '', category: '', sortOrder: '0' });
        fetchFaqs();
      } else {
        toast.error('Failed to create FAQ');
      }
    } catch {
      toast.error('Failed to create FAQ');
    }
  }

  async function handleCreateArticle() {
    if (!kbForm.title || !kbForm.content) {
      toast.error('Title and content are required');
      return;
    }
    try {
      const res = await fetch('/api/support/knowledge-base', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: kbForm.title,
          content: kbForm.content,
          category: kbForm.category || null,
          tags: kbForm.tags ? kbForm.tags.split(',').map((t) => t.trim()) : [],
        }),
      });
      if (res.ok) {
        toast.success('Article created successfully');
        setDialogOpen(false);
        setKbForm({ title: '', content: '', category: '', tags: '' });
        fetchArticles();
      } else {
        toast.error('Failed to create article');
      }
    } catch {
      toast.error('Failed to create article');
    }
  }

  function getPriorityColor(priority: string) {
    switch (priority) {
      case 'high': case 'urgent': return 'bg-red-100 text-red-800 dark:bg-red-950/30 dark:text-red-400';
      case 'medium': return 'bg-amber-100 text-amber-800 dark:bg-amber-950/30 dark:text-amber-400';
      case 'low': return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
    }
  }

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Support</h1>
          <p className="text-muted-foreground">Manage customer support, FAQs, and knowledge base</p>
        </div>
        <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setDialogOpen(true)}>
          <Plus className="mr-2 size-4" />
          Create New
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as SupportTab)}>
        <TabsList>
          <TabsTrigger value="tickets" className="gap-1.5"><Ticket className="size-3.5" /> Tickets</TabsTrigger>
          <TabsTrigger value="faq" className="gap-1.5"><HelpCircle className="size-3.5" /> FAQ</TabsTrigger>
          <TabsTrigger value="knowledge-base" className="gap-1.5"><BookOpen className="size-3.5" /> Knowledge Base</TabsTrigger>
          <TabsTrigger value="chat" className="gap-1.5"><MessageCircle className="size-3.5" /> Live Chat</TabsTrigger>
        </TabsList>

        {/* Tickets Tab */}
        <TabsContent value="tickets" className="mt-4 space-y-4">
          {/* Stats */}
          <div className="grid gap-4 sm:grid-cols-4">
            <Card className="relative overflow-hidden">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Open</p>
                    <p className="text-2xl font-bold text-amber-600">{tickets.filter((t) => t.status === 'open').length}</p>
                  </div>
                  <div className="flex size-10 items-center justify-center rounded-lg bg-amber-50 dark:bg-amber-950/30">
                    <AlertCircle className="size-5 text-amber-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="relative overflow-hidden">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">In Progress</p>
                    <p className="text-2xl font-bold text-blue-600">{tickets.filter((t) => t.status === 'in_progress').length}</p>
                  </div>
                  <div className="flex size-10 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-950/30">
                    <Clock className="size-5 text-blue-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="relative overflow-hidden">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Resolved</p>
                    <p className="text-2xl font-bold text-emerald-600">{tickets.filter((t) => t.status === 'resolved').length}</p>
                  </div>
                  <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-50 dark:bg-emerald-950/30">
                    <CheckCircle2 className="size-5 text-emerald-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="relative overflow-hidden">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Total</p>
                    <p className="text-2xl font-bold">{total}</p>
                  </div>
                  <div className="flex size-10 items-center justify-center rounded-lg bg-gray-50 dark:bg-gray-950/30">
                    <Ticket className="size-5 text-gray-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Filter */}
          <div className="flex gap-3">
            <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setPage(1); }}>
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="Filter status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="open">Open</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="resolved">Resolved</SelectItem>
                <SelectItem value="closed">Closed</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Tickets Table */}
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Subject</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead className="w-[60px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <TableRow key={i}>
                        {Array.from({ length: 7 }).map((_, j) => (
                          <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>
                        ))}
                      </TableRow>
                    ))
                  ) : tickets.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No tickets found</TableCell>
                    </TableRow>
                  ) : (
                    tickets.map((ticket) => (
                      <TableRow key={ticket.id}>
                        <TableCell className="font-medium text-sm max-w-[200px] truncate">{ticket.subject}</TableCell>
                        <TableCell className="text-sm capitalize">{ticket.category || '—'}</TableCell>
                        <TableCell>
                          <Badge variant="secondary" className={`text-xs capitalize ${getPriorityColor(ticket.priority)}`}>
                            {ticket.priority}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className={`text-xs capitalize ${getStatusColor(ticket.status)}`}>
                            {ticket.status.replace(/_/g, ' ')}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm">{ticket.user?.name || 'Customer'}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{formatDate(ticket.createdAt)}</TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-8"
                            onClick={async () => {
                              try {
                                const res = await fetch(`/api/support/tickets/${ticket.id}`);
                                if (res.ok) {
                                  const json = await res.json();
                                  setSelectedTicket(json.data || json);
                                  setTicketDetailOpen(true);
                                }
                              } catch { /* */ }
                            }}
                          >
                            <Eye className="size-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-4 py-3 border-t">
                <p className="text-sm text-muted-foreground">{(page - 1) * limit + 1}-{Math.min(page * limit, total)} of {total}</p>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="icon" className="size-8" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                    <ChevronLeft className="size-4" />
                  </Button>
                  <Button variant="outline" size="icon" className="size-8" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
                    <ChevronRight className="size-4" />
                  </Button>
                </div>
              </div>
            )}
          </Card>
        </TabsContent>

        {/* FAQ Tab */}
        <TabsContent value="faq" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Frequently Asked Questions</CardTitle>
              <CardDescription>Manage FAQ entries for customers</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Question</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Sort</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    Array.from({ length: 3 }).map((_, i) => (
                      <TableRow key={i}>
                        {Array.from({ length: 4 }).map((_, j) => (
                          <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>
                        ))}
                      </TableRow>
                    ))
                  ) : faqs.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">No FAQs yet</TableCell>
                    </TableRow>
                  ) : (
                    faqs.map((faq) => (
                      <TableRow key={faq.id}>
                        <TableCell className="font-medium text-sm max-w-[300px]">{faq.question}</TableCell>
                        <TableCell className="text-sm">{faq.category || '—'}</TableCell>
                        <TableCell className="text-sm">{faq.sortOrder}</TableCell>
                        <TableCell>
                          <Badge variant="secondary" className={`text-xs ${getStatusColor(faq.isActive ? 'active' : 'inactive')}`}>
                            {faq.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Knowledge Base Tab */}
        <TabsContent value="knowledge-base" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Knowledge Base Articles</CardTitle>
              <CardDescription>Help articles and documentation</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Views</TableHead>
                    <TableHead>Helpful</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    Array.from({ length: 3 }).map((_, i) => (
                      <TableRow key={i}>
                        {Array.from({ length: 5 }).map((_, j) => (
                          <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>
                        ))}
                      </TableRow>
                    ))
                  ) : articles.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No articles yet</TableCell>
                    </TableRow>
                  ) : (
                    articles.map((article) => (
                      <TableRow key={article.id}>
                        <TableCell className="font-medium text-sm">{article.title}</TableCell>
                        <TableCell className="text-sm">{article.category || '—'}</TableCell>
                        <TableCell className="text-sm">{article.viewCount}</TableCell>
                        <TableCell className="text-sm">{article.helpfulCount}</TableCell>
                        <TableCell>
                          <Badge variant="secondary" className={`text-xs ${getStatusColor(article.isActive ? 'active' : 'inactive')}`}>
                            {article.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Chat Tab */}
        <TabsContent value="chat" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Live Chat</CardTitle>
              <CardDescription>Real-time customer support conversations</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                <MessageCircle className="size-12 mb-3 opacity-20" />
                <p className="font-medium">Live Chat System</p>
                <p className="text-sm mt-1">Active conversations will appear here</p>
                <p className="text-xs mt-2">Chat is available via the support chat API endpoints</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Ticket Detail Dialog */}
      <Dialog open={ticketDetailOpen} onOpenChange={setTicketDetailOpen}>
        <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedTicket?.subject}</DialogTitle>
            <DialogDescription>
              Ticket from {selectedTicket?.user?.name || 'Customer'} • {selectedTicket?.priority} priority
            </DialogDescription>
          </DialogHeader>
          {selectedTicket && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className={`text-xs capitalize ${getStatusColor(selectedTicket.status)}`}>
                  {selectedTicket.status.replace(/_/g, ' ')}
                </Badge>
                <Badge variant="secondary" className={`text-xs capitalize ${getPriorityColor(selectedTicket.priority)}`}>
                  {selectedTicket.priority}
                </Badge>
                <span className="text-xs text-muted-foreground ml-auto">{formatDate(selectedTicket.createdAt)}</span>
              </div>
              <Separator />
              {/* Replies */}
              <div className="space-y-3 max-h-[300px] overflow-y-auto">
                {(selectedTicket.replies || []).map((reply) => (
                  <div key={reply.id} className={`rounded-lg p-3 ${reply.isAdmin ? 'bg-emerald-50 dark:bg-emerald-950/20 ml-4' : 'bg-muted/50 mr-4'}`}>
                    <div className="flex items-center gap-2 mb-1">
                      <Avatar className="size-6">
                        <AvatarFallback className={`text-xs ${reply.isAdmin ? 'bg-emerald-100 dark:bg-emerald-950/30 text-emerald-700' : 'bg-amber-100 dark:bg-amber-950/30 text-amber-700'}`}>
                          {reply.isAdmin ? 'A' : 'C'}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-xs font-medium">{reply.isAdmin ? 'Admin' : 'Customer'}</span>
                      <span className="text-xs text-muted-foreground">{formatDateTime(reply.createdAt)}</span>
                    </div>
                    <p className="text-sm">{reply.message}</p>
                  </div>
                ))}
                {(!selectedTicket.replies || selectedTicket.replies.length === 0) && (
                  <p className="text-sm text-muted-foreground text-center py-4">No replies yet</p>
                )}
              </div>
              <Separator />
              {/* Reply Form */}
              <div className="space-y-3">
                <Textarea
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Type your reply..."
                  rows={3}
                />
                <div className="flex items-center justify-between">
                  <div className="flex gap-2">
                    {selectedTicket.status !== 'closed' && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleUpdateTicketStatus(selectedTicket.id, 'closed')}
                      >
                        Close Ticket
                      </Button>
                    )}
                    {selectedTicket.status === 'open' && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleUpdateTicketStatus(selectedTicket.id, 'in_progress')}
                      >
                        Mark In Progress
                      </Button>
                    )}
                  </div>
                  <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleReply}>
                    <Send className="mr-2 size-4" />
                    Send Reply
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Create Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Create {activeTab === 'faq' ? 'FAQ' : activeTab === 'knowledge-base' ? 'Article' : 'Item'}</DialogTitle>
            <DialogDescription>Add a new support resource</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {activeTab === 'faq' && (
              <>
                <div className="space-y-2">
                  <Label>Question *</Label>
                  <Input value={faqForm.question} onChange={(e) => setFaqForm({ ...faqForm, question: e.target.value })} placeholder="Enter question" />
                </div>
                <div className="space-y-2">
                  <Label>Answer *</Label>
                  <Textarea value={faqForm.answer} onChange={(e) => setFaqForm({ ...faqForm, answer: e.target.value })} placeholder="Enter answer" rows={4} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label>Category</Label>
                    <Input value={faqForm.category} onChange={(e) => setFaqForm({ ...faqForm, category: e.target.value })} placeholder="e.g., Shipping" />
                  </div>
                  <div className="space-y-2">
                    <Label>Sort Order</Label>
                    <Input type="number" value={faqForm.sortOrder} onChange={(e) => setFaqForm({ ...faqForm, sortOrder: e.target.value })} />
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
                  <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleCreateFaq}>Create FAQ</Button>
                </div>
              </>
            )}
            {activeTab === 'knowledge-base' && (
              <>
                <div className="space-y-2">
                  <Label>Title *</Label>
                  <Input value={kbForm.title} onChange={(e) => setKbForm({ ...kbForm, title: e.target.value })} placeholder="Article title" />
                </div>
                <div className="space-y-2">
                  <Label>Content *</Label>
                  <Textarea value={kbForm.content} onChange={(e) => setKbForm({ ...kbForm, content: e.target.value })} placeholder="Article content (HTML)" rows={5} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label>Category</Label>
                    <Input value={kbForm.category} onChange={(e) => setKbForm({ ...kbForm, category: e.target.value })} placeholder="e.g., Getting Started" />
                  </div>
                  <div className="space-y-2">
                    <Label>Tags</Label>
                    <Input value={kbForm.tags} onChange={(e) => setKbForm({ ...kbForm, tags: e.target.value })} placeholder="tag1, tag2" />
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
                  <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleCreateArticle}>Create Article</Button>
                </div>
              </>
            )}
            {!['faq', 'knowledge-base'].includes(activeTab) && (
              <div className="text-center py-8 text-muted-foreground">
                <p className="text-sm">Creation for this section is available through the API.</p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
