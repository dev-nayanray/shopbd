'use client';

import {
  MessageSquare,
  Ticket,
  HelpCircle,
  BookOpen,
  Plus,
  Send,
  Clock,
  ChevronDown,
  ChevronUp,
  Search,
  Loader2,
  AlertCircle,
  X,
  CheckCircle2,
  Eye,
  ArrowLeft,
} from 'lucide-react';
import { useState, useEffect, useCallback, useRef } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { getStatusColor, formatDate, timeAgo } from '@/lib/utils-ecommerce';
import { useAuthStore } from '@/stores/auth-store';
import { useUIStore } from '@/stores/ui-store';
import type {
  SupportTicket,
  Faq,
  KnowledgeBaseArticle,
  ChatConversation,
  ChatMessage,
  TicketReply,
} from '@/types';

// ============ MY TICKETS TAB ============

function MyTicketsTab() {
  const { user } = useAuthStore();
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [replyMessage, setReplyMessage] = useState('');
  const [replyLoading, setReplyLoading] = useState(false);
  const [showNewTicket, setShowNewTicket] = useState(false);
  const [newTicket, setNewTicket] = useState({
    subject: '',
    category: 'general',
    priority: 'medium',
  });
  const [creatingTicket, setCreatingTicket] = useState(false);

  const fetchTickets = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const res = await fetch(
        `/api/support/tickets?userId=${user.id}&limit=50&sort=updatedAt&order=desc`
      );
      const data = await res.json();
      if (data.success) {
        setTickets(data.data);
      }
    } catch {
      toast.error('Failed to load tickets');
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  const fetchTicketDetail = useCallback(async (ticketId: string) => {
    try {
      const res = await fetch(`/api/support/tickets/${ticketId}`);
      const data = await res.json();
      if (data.success) {
        setSelectedTicket(data.data);
      }
    } catch {
      toast.error('Failed to load ticket details');
    }
  }, []);

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id || !newTicket.subject.trim()) return;

    setCreatingTicket(true);
    try {
      const res = await fetch('/api/support/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          subject: newTicket.subject,
          category: newTicket.category,
          priority: newTicket.priority,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success('Ticket created successfully');
        setShowNewTicket(false);
        setNewTicket({ subject: '', category: 'general', priority: 'medium' });
        fetchTickets();
      } else {
        toast.error(data.error || 'Failed to create ticket');
      }
    } catch {
      toast.error('Failed to create ticket');
    } finally {
      setCreatingTicket(false);
    }
  };

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !replyMessage.trim() || !user?.id) return;

    setReplyLoading(true);
    try {
      const res = await fetch(`/api/support/tickets/${selectedTicket.id}/replies`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          message: replyMessage,
          isAdmin: false,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success('Reply sent');
        setReplyMessage('');
        fetchTicketDetail(selectedTicket.id);
      } else {
        toast.error(data.error || 'Failed to send reply');
      }
    } catch {
      toast.error('Failed to send reply');
    } finally {
      setReplyLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4 p-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-24 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  // Ticket detail view
  if (selectedTicket) {
    return (
      <div className="p-4 space-y-4">
        <Button
          variant="ghost"
          onClick={() => setSelectedTicket(null)}
          className="mb-2"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to tickets
        </Button>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <CardTitle className="text-lg">{selectedTicket.subject}</CardTitle>
                <p className="text-sm text-muted-foreground mt-1">
                  {selectedTicket.category && (
                    <Badge variant="outline" className="mr-2">
                      {selectedTicket.category}
                    </Badge>
                  )}
                  <Badge className={getStatusColor(selectedTicket.status)}>
                    {selectedTicket.status.replace('_', ' ')}
                  </Badge>
                  <Badge
                    variant="outline"
                    className={
                      selectedTicket.priority === 'high'
                        ? 'border-red-300 text-red-600'
                        : selectedTicket.priority === 'low'
                        ? 'border-gray-300 text-gray-600'
                        : 'border-amber-300 text-amber-600'
                    }
                  >
                    {selectedTicket.priority}
                  </Badge>
                </p>
              </div>
              <span className="text-xs text-muted-foreground whitespace-nowrap">
                {formatDate(selectedTicket.createdAt)}
              </span>
            </div>
          </CardHeader>
        </Card>

        {/* Replies */}
        <ScrollArea className="max-h-96">
          <div className="space-y-3">
            {(selectedTicket.replies as TicketReply[])?.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-6">
                No replies yet. We&apos;ll respond shortly.
              </p>
            )}
            {(selectedTicket.replies as TicketReply[])?.map((reply: TicketReply) => (
              <div
                key={reply.id}
                className={`p-3 rounded-lg ${
                  reply.isAdmin
                    ? 'bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800'
                    : 'bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-medium">
                    {reply.isAdmin ? '🛡️ Support Team' : '👤 You'}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {timeAgo(reply.createdAt)}
                  </span>
                </div>
                <p className="text-sm whitespace-pre-wrap">{reply.message}</p>
              </div>
            ))}
          </div>
        </ScrollArea>

        {/* Reply form */}
        {selectedTicket.status !== 'closed' && (
          <form onSubmit={handleReply} className="space-y-3">
            <Textarea
              placeholder="Type your reply..."
              value={replyMessage}
              onChange={(e) => setReplyMessage(e.target.value)}
              rows={3}
              required
            />
            <Button
              type="submit"
              className="bg-amber-600 hover:bg-amber-700"
              disabled={replyLoading || !replyMessage.trim()}
            >
              {replyLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Send className="mr-2 h-4 w-4" />
              )}
              Send Reply
            </Button>
          </form>
        )}
      </div>
    );
  }

  // Ticket list view
  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-lg">My Tickets</h3>
        <Dialog open={showNewTicket} onOpenChange={setShowNewTicket}>
          <DialogTrigger asChild>
            <Button className="bg-amber-600 hover:bg-amber-700" size="sm">
              <Plus className="mr-1 h-4 w-4" />
              New Ticket
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Support Ticket</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreateTicket} className="space-y-4">
              <div className="space-y-2">
                <Label>Subject</Label>
                <Input
                  placeholder="Describe your issue briefly"
                  value={newTicket.subject}
                  onChange={(e) =>
                    setNewTicket({ ...newTicket, subject: e.target.value })
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Category</Label>
                <Select
                  value={newTicket.category}
                  onValueChange={(v) => setNewTicket({ ...newTicket, category: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="general">General</SelectItem>
                    <SelectItem value="order">Order Issue</SelectItem>
                    <SelectItem value="payment">Payment Issue</SelectItem>
                    <SelectItem value="shipping">Shipping Issue</SelectItem>
                    <SelectItem value="product">Product Issue</SelectItem>
                    <SelectItem value="account">Account Issue</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Priority</Label>
                <Select
                  value={newTicket.priority}
                  onValueChange={(v) => setNewTicket({ ...newTicket, priority: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button
                type="submit"
                className="w-full bg-amber-600 hover:bg-amber-700"
                disabled={creatingTicket}
              >
                {creatingTicket ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : null}
                Create Ticket
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {tickets.length === 0 ? (
        <div className="text-center py-12">
          <Ticket className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
          <h4 className="font-medium text-lg">No tickets yet</h4>
          <p className="text-sm text-muted-foreground mt-1">
            Create a support ticket if you need any help
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {tickets.map((ticket) => (
            <Card
              key={ticket.id}
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => fetchTicketDetail(ticket.id)}
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-sm truncate">{ticket.subject}</h4>
                    <div className="flex items-center gap-2 mt-1.5">
                      <Badge className={getStatusColor(ticket.status)}>
                        {ticket.status.replace('_', ' ')}
                      </Badge>
                      {ticket.category && (
                        <Badge variant="outline" className="text-xs">
                          {ticket.category}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs text-muted-foreground">
                      {timeAgo(ticket.createdAt)}
                    </p>
                    {(ticket as any)._count?.replies > 0 && (
                      <p className="text-xs text-amber-600 mt-1">
                        {(ticket as any)._count.replies}{' '}
                        {(ticket as any)._count.replies === 1 ? 'reply' : 'replies'}
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// ============ FAQ TAB ============

function FAQTab() {
  const [faqs, setFaqs] = useState<Faq[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  useEffect(() => {
    const fetchFaqs = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ limit: '100', sort: 'sortOrder', order: 'asc' });
        if (selectedCategory !== 'all') params.set('category', selectedCategory);
        const res = await fetch(`/api/support/faq?${params}`);
        const data = await res.json();
        if (data.success) {
          setFaqs(data.data);
        }
      } catch {
        toast.error('Failed to load FAQs');
      } finally {
        setLoading(false);
      }
    };
    fetchFaqs();
  }, [selectedCategory]);

  // Group FAQs by category
  const categories = Array.from(new Set(faqs.map((f) => f.category || 'General')));
  const groupedFaqs = categories.reduce(
    (acc, cat) => {
      acc[cat] = faqs.filter((f) => (f.category || 'General') === cat);
      return acc;
    },
    {} as Record<string, Faq[]>
  );

  if (loading) {
    return (
      <div className="space-y-4 p-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-16 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-lg">Frequently Asked Questions</h3>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          variant={selectedCategory === 'all' ? 'default' : 'outline'}
          onClick={() => setSelectedCategory('all')}
          className={selectedCategory === 'all' ? 'bg-amber-600 hover:bg-amber-700' : ''}
        >
          All
        </Button>
        {categories.map((cat) => (
          <Button
            key={cat}
            size="sm"
            variant={selectedCategory === cat ? 'default' : 'outline'}
            onClick={() => setSelectedCategory(cat)}
            className={selectedCategory === cat ? 'bg-amber-600 hover:bg-amber-700' : ''}
          >
            {cat}
          </Button>
        ))}
      </div>

      {faqs.length === 0 ? (
        <div className="text-center py-12">
          <HelpCircle className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
          <h4 className="font-medium text-lg">No FAQs available</h4>
          <p className="text-sm text-muted-foreground mt-1">
            Check back later for frequently asked questions
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {Object.entries(groupedFaqs).map(([category, items]) => (
            <div key={category}>
              {selectedCategory === 'all' && (
                <h4 className="font-semibold text-sm text-amber-600 dark:text-amber-400 mb-2 mt-4 first:mt-0">
                  {category}
                </h4>
              )}
              {items.map((faq) => (
                <Card key={faq.id} className="mb-2">
                  <button
                    className="w-full text-left p-4 flex items-start justify-between gap-2"
                    onClick={() =>
                      setExpandedId(expandedId === faq.id ? null : faq.id)
                    }
                  >
                    <span className="font-medium text-sm">{faq.question}</span>
                    {expandedId === faq.id ? (
                      <ChevronUp className="h-4 w-4 shrink-0 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
                    )}
                  </button>
                  {expandedId === faq.id && (
                    <div className="px-4 pb-4 pt-0">
                      <Separator className="mb-3" />
                      <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                        {faq.answer}
                      </p>
                    </div>
                  )}
                </Card>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ============ KNOWLEDGE BASE TAB ============

function KnowledgeBaseTab() {
  const [articles, setArticles] = useState<KnowledgeBaseArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedArticle, setSelectedArticle] = useState<KnowledgeBaseArticle | null>(null);
  const [articleLoading, setArticleLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const fetchArticles = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: '50', sort: 'createdAt', order: 'desc' });
      if (searchQuery) params.set('search', searchQuery);
      if (selectedCategory !== 'all') params.set('category', selectedCategory);
      const res = await fetch(`/api/support/knowledge-base?${params}`);
      const data = await res.json();
      if (data.success) {
        setArticles(data.data);
      }
    } catch {
      toast.error('Failed to load articles');
    } finally {
      setLoading(false);
    }
  }, [searchQuery, selectedCategory]);

  useEffect(() => {
    fetchArticles();
  }, [fetchArticles]);

  const handleViewArticle = async (slug: string) => {
    setArticleLoading(true);
    try {
      const res = await fetch(`/api/support/knowledge-base/${slug}`);
      const data = await res.json();
      if (data.success) {
        setSelectedArticle(data.data);
      }
    } catch {
      toast.error('Failed to load article');
    } finally {
      setArticleLoading(false);
    }
  };

  const categories = Array.from(
    new Set(articles.map((a) => a.category || 'Uncategorized'))
  );

  // Article detail view
  if (selectedArticle) {
    return (
      <div className="p-4 space-y-4">
        <Button
          variant="ghost"
          onClick={() => setSelectedArticle(null)}
          className="mb-2"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to articles
        </Button>

        <Card>
          <CardHeader>
            <CardTitle className="text-xl">{selectedArticle.title}</CardTitle>
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              {selectedArticle.category && (
                <Badge variant="outline">{selectedArticle.category}</Badge>
              )}
              <span className="flex items-center gap-1">
                <Eye className="h-3 w-3" />
                {selectedArticle.viewCount} views
              </span>
              <CheckCircle2 className="h-3 w-3 text-emerald-500" />
              <span>{selectedArticle.helpfulCount} found helpful</span>
            </div>
            {Array.isArray(selectedArticle.tags) &&
              (selectedArticle.tags as string[]).length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {(selectedArticle.tags as string[]).map((tag: string) => (
                    <Badge key={tag} variant="secondary" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
              )}
          </CardHeader>
          <CardContent>
            <div
              className="prose prose-sm dark:prose-invert max-w-none"
              dangerouslySetInnerHTML={{ __html: selectedArticle.content }}
            />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-lg">Knowledge Base</h3>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search articles..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          variant={selectedCategory === 'all' ? 'default' : 'outline'}
          onClick={() => setSelectedCategory('all')}
          className={selectedCategory === 'all' ? 'bg-amber-600 hover:bg-amber-700' : ''}
        >
          All
        </Button>
        {categories.map((cat) => (
          <Button
            key={cat}
            size="sm"
            variant={selectedCategory === cat ? 'default' : 'outline'}
            onClick={() => setSelectedCategory(cat)}
            className={selectedCategory === cat ? 'bg-amber-600 hover:bg-amber-700' : ''}
          >
            {cat}
          </Button>
        ))}
      </div>

      {loading || articleLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-20 w-full rounded-lg" />
          ))}
        </div>
      ) : articles.length === 0 ? (
        <div className="text-center py-12">
          <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
          <h4 className="font-medium text-lg">No articles found</h4>
          <p className="text-sm text-muted-foreground mt-1">
            {searchQuery
              ? 'Try different search terms'
              : 'Knowledge base articles coming soon'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {articles.map((article) => (
            <Card
              key={article.id}
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => handleViewArticle(article.slug)}
            >
              <CardContent className="p-4">
                <h4 className="font-medium text-sm mb-1">{article.title}</h4>
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  {article.category && (
                    <Badge variant="outline" className="text-xs">
                      {article.category}
                    </Badge>
                  )}
                  <span className="flex items-center gap-1">
                    <Eye className="h-3 w-3" />
                    {article.viewCount}
                  </span>
                  <span>{timeAgo(article.createdAt)}</span>
                </div>
                {Array.isArray(article.tags) && (article.tags as string[]).length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {(article.tags as string[]).slice(0, 3).map((tag: string) => (
                      <Badge key={tag} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// ============ LIVE CHAT TAB ============

function LiveChatTab() {
  const { user } = useAuthStore();
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeConversation, setActiveConversation] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [messageInput, setMessageInput] = useState('');
  const [sendingMessage, setSendingMessage] = useState(false);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [showNewChat, setShowNewChat] = useState(false);
  const [newChatSubject, setNewChatSubject] = useState('');
  const [newChatMessage, setNewChatMessage] = useState('');
  const [startingChat, setStartingChat] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const fetchConversations = useCallback(async () => {
    if (!user?.id) return;
    try {
      const res = await fetch(
        `/api/support/chat?userId=${user.id}&limit=50&sort=updatedAt&order=desc`
      );
      const data = await res.json();
      if (data.success) {
        setConversations(data.data);
      }
    } catch {
      // Silent fail for polling
    }
  }, [user?.id]);

  const fetchMessages = useCallback(
    async (conversationId: string) => {
      try {
        const res = await fetch(
          `/api/support/chat/${conversationId}/messages?limit=100`
        );
        const data = await res.json();
        if (data.success) {
          setMessages(data.data);
        }
      } catch {
        // Silent fail for polling
      }
    },
    []
  );

  // Initial load
  useEffect(() => {
    if (!user?.id) {
      setLoading(false);
      return;
    }
    fetchConversations().finally(() => setLoading(false));
  }, [user?.id, fetchConversations]);

  // Polling for active conversation
  useEffect(() => {
    if (activeConversation) {
      fetchMessages(activeConversation);
      pollIntervalRef.current = setInterval(() => {
        fetchMessages(activeConversation);
        fetchConversations();
      }, 5000);
    }
    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
      }
    };
  }, [activeConversation, fetchMessages, fetchConversations]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleStartChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id) return;

    setStartingChat(true);
    try {
      const res = await fetch('/api/support/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          subject: newChatSubject || undefined,
          initialMessage: newChatMessage || undefined,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success('Chat started');
        setShowNewChat(false);
        setNewChatSubject('');
        setNewChatMessage('');
        fetchConversations();
        setActiveConversation(data.data.id);
      } else {
        toast.error(data.error || 'Failed to start chat');
      }
    } catch {
      toast.error('Failed to start chat');
    } finally {
      setStartingChat(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConversation || !messageInput.trim()) return;

    setSendingMessage(true);
    try {
      const res = await fetch(`/api/support/chat/${activeConversation}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderId: user?.id,
          senderType: 'customer',
          message: messageInput,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setMessages((prev) => [...prev, data.data]);
        setMessageInput('');
      } else {
        toast.error(data.error || 'Failed to send message');
      }
    } catch {
      toast.error('Failed to send message');
    } finally {
      setSendingMessage(false);
    }
  };

  if (!user) {
    return (
      <div className="text-center py-12 p-4">
        <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
        <h4 className="font-medium text-lg">Sign in to chat</h4>
        <p className="text-sm text-muted-foreground mt-1">
          Please sign in to access live chat support
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="space-y-4 p-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-16 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  // Active conversation view
  if (activeConversation) {
    const conversation = conversations.find((c) => c.id === activeConversation);
    return (
      <div className="flex flex-col h-[500px]">
        {/* Chat header */}
        <div className="flex items-center justify-between p-3 border-b bg-muted/50">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setActiveConversation(null)}
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <p className="font-medium text-sm">
                {conversation?.subject || 'Live Chat'}
              </p>
              <div className="flex items-center gap-1">
                <span
                  className={`w-2 h-2 rounded-full ${
                    conversation?.status === 'active'
                      ? 'bg-emerald-500'
                      : conversation?.status === 'waiting'
                      ? 'bg-amber-500'
                      : 'bg-gray-400'
                  }`}
                />
                <span className="text-xs text-muted-foreground capitalize">
                  {conversation?.status || 'connecting...'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Messages */}
        <ScrollArea className="flex-1 p-4">
          <div className="space-y-3">
            {messagesLoading ? (
              <div className="text-center py-4">
                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground mx-auto" />
              </div>
            ) : messages.length === 0 ? (
              <div className="text-center py-8">
                <MessageSquare className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">
                  Start the conversation by sending a message
                </p>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${
                    msg.senderType === 'customer' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <div
                    className={`max-w-[80%] p-3 rounded-lg ${
                      msg.senderType === 'customer'
                        ? 'bg-amber-600 text-white rounded-br-sm'
                        : 'bg-muted rounded-bl-sm'
                    }`}
                  >
                    <p className="text-sm whitespace-pre-wrap">{msg.message}</p>
                    <p
                      className={`text-xs mt-1 ${
                        msg.senderType === 'customer'
                          ? 'text-amber-200'
                          : 'text-muted-foreground'
                      }`}
                    >
                      {timeAgo(msg.createdAt)}
                    </p>
                  </div>
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>

        {/* Message input */}
        <form
          onSubmit={handleSendMessage}
          className="p-3 border-t flex gap-2"
        >
          <Input
            placeholder="Type a message..."
            value={messageInput}
            onChange={(e) => setMessageInput(e.target.value)}
            disabled={sendingMessage}
            className="flex-1"
          />
          <Button
            type="submit"
            size="icon"
            className="bg-amber-600 hover:bg-amber-700 shrink-0"
            disabled={sendingMessage || !messageInput.trim()}
          >
            {sendingMessage ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </form>
      </div>
    );
  }

  // Conversation list view
  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-lg">Live Chat</h3>
        <Button
          className="bg-amber-600 hover:bg-amber-700"
          size="sm"
          onClick={() => setShowNewChat(true)}
        >
          <Plus className="mr-1 h-4 w-4" />
          New Chat
        </Button>
      </div>

      {/* New Chat Dialog */}
      <Dialog open={showNewChat} onOpenChange={setShowNewChat}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Start a New Chat</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleStartChat} className="space-y-4">
            <div className="space-y-2">
              <Label>Subject (optional)</Label>
              <Input
                placeholder="What do you need help with?"
                value={newChatSubject}
                onChange={(e) => setNewChatSubject(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Initial Message</Label>
              <Textarea
                placeholder="Describe your issue..."
                value={newChatMessage}
                onChange={(e) => setNewChatMessage(e.target.value)}
                rows={3}
              />
            </div>
            <Button
              type="submit"
              className="w-full bg-amber-600 hover:bg-amber-700"
              disabled={startingChat}
            >
              {startingChat ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              Start Chat
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {conversations.length === 0 ? (
        <div className="text-center py-12">
          <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
          <h4 className="font-medium text-lg">No conversations yet</h4>
          <p className="text-sm text-muted-foreground mt-1">
            Start a new chat to get live support
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {conversations.map((conv) => (
            <Card
              key={conv.id}
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => {
                setActiveConversation(conv.id);
                setMessagesLoading(true);
                fetchMessages(conv.id).finally(() => setMessagesLoading(false));
              }}
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          conv.status === 'active'
                            ? 'bg-emerald-500'
                            : conv.status === 'waiting'
                            ? 'bg-amber-500'
                            : 'bg-gray-400'
                        }`}
                      />
                      <h4 className="font-medium text-sm truncate">
                        {conv.subject || 'Live Chat'}
                      </h4>
                    </div>
                    {(conv as any).lastMessage && (
                      <p className="text-xs text-muted-foreground mt-1 truncate">
                        {(conv as any).lastMessage.message}
                      </p>
                    )}
                  </div>
                  <div className="text-right shrink-0">
                    <Badge
                      variant="outline"
                      className={`text-xs capitalize ${
                        conv.status === 'active'
                          ? 'border-emerald-300 text-emerald-600'
                          : conv.status === 'waiting'
                          ? 'border-amber-300 text-amber-600'
                          : 'border-gray-300 text-gray-500'
                      }`}
                    >
                      {conv.status}
                    </Badge>
                    <p className="text-xs text-muted-foreground mt-1">
                      {timeAgo(conv.createdAt)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// ============ MAIN CUSTOMER SUPPORT COMPONENT ============

export function CustomerSupport() {
  const navigate = useUIStore((s) => s.navigate);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-600 to-amber-600 text-white">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <Button
            variant="ghost"
            className="text-white/80 hover:text-white hover:bg-white/10 mb-4"
            onClick={() => navigate('home')}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Store
          </Button>
          <h1 className="text-3xl font-bold">Customer Support</h1>
          <p className="text-white/80 mt-2">
            Get help with your orders, account, and any questions
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 -mt-4">
        <Card className="overflow-hidden">
          <Tabs defaultValue="tickets" className="w-full">
            <TabsList className="w-full rounded-none border-b bg-transparent h-12 p-0">
              <TabsTrigger
                value="tickets"
                className="flex-1 data-[state=active]:border-b-2 data-[state=active]:border-amber-500 rounded-none gap-2"
              >
                <Ticket className="h-4 w-4" />
                <span className="hidden sm:inline">My Tickets</span>
                <span className="sm:hidden">Tickets</span>
              </TabsTrigger>
              <TabsTrigger
                value="faq"
                className="flex-1 data-[state=active]:border-b-2 data-[state=active]:border-amber-500 rounded-none gap-2"
              >
                <HelpCircle className="h-4 w-4" />
                FAQ
              </TabsTrigger>
              <TabsTrigger
                value="knowledge-base"
                className="flex-1 data-[state=active]:border-b-2 data-[state=active]:border-amber-500 rounded-none gap-2"
              >
                <BookOpen className="h-4 w-4" />
                <span className="hidden sm:inline">Knowledge Base</span>
                <span className="sm:hidden">Articles</span>
              </TabsTrigger>
              <TabsTrigger
                value="chat"
                className="flex-1 data-[state=active]:border-b-2 data-[state=active]:border-amber-500 rounded-none gap-2"
              >
                <MessageSquare className="h-4 w-4" />
                <span className="hidden sm:inline">Live Chat</span>
                <span className="sm:hidden">Chat</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="tickets" className="mt-0">
              <MyTicketsTab />
            </TabsContent>
            <TabsContent value="faq" className="mt-0">
              <FAQTab />
            </TabsContent>
            <TabsContent value="knowledge-base" className="mt-0">
              <KnowledgeBaseTab />
            </TabsContent>
            <TabsContent value="chat" className="mt-0">
              <LiveChatTab />
            </TabsContent>
          </Tabs>
        </Card>
      </div>
    </div>
  );
}

export default CustomerSupport;
