'use client';

import {
  Plus,
  Search,
  Eye,
  ChevronLeft,
  ChevronRight,
  Ticket,
  Send,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { formatDateTime, getStatusColor } from '@/lib/utils-ecommerce';
import type { SupportTicket } from './types';

export function TicketsTab() {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [categoryFilter] = useState('all');
  const [createOpen, setCreateOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [replyText, setReplyText] = useState('');
  const [_internalNote, _setInternalNote] = useState('');
  const [createForm, setCreateForm] = useState({ userId: '', subject: '', category: 'general', priority: 'medium' });
  const limit = 10;

  useEffect(() => {
    fetchTickets();
  }, [page, statusFilter, priorityFilter]);

  async function fetchTickets() {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        ...(statusFilter !== 'all' && { status: statusFilter }),
        ...(priorityFilter !== 'all' && { priority: priorityFilter }),
        ...(categoryFilter !== 'all' && { category: categoryFilter }),
      });
      const res = await fetch(`/api/support/tickets?${params}`);
      if (res.ok) {
        const json = await res.json();
        setTickets(json.data || []);
        setTotal(json.pagination?.total || 0);
      }
    } catch (error) {
      console.error('Failed to fetch tickets:', error);
    } finally {
      setLoading(false);
    }
  }

  async function openTicketDetail(ticket: SupportTicket) {
    setSelectedTicket(ticket);
    setDetailOpen(true);
    // Fetch replies
    try {
      const res = await fetch(`/api/support/tickets/${ticket.id}/replies`);
      if (res.ok) {
        const json = await res.json();
        setSelectedTicket({ ...ticket, replies: json.data || [] });
      }
    } catch {
      // ignore
    }
  }

  async function handleCreate() {
    if (!createForm.userId || !createForm.subject) {
      toast.error('Customer ID and subject are required');
      return;
    }
    try {
      const res = await fetch('/api/support/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(createForm),
      });
      if (res.ok) {
        toast.success('Ticket created');
        setCreateOpen(false);
        setCreateForm({ userId: '', subject: '', category: 'general', priority: 'medium' });
        fetchTickets();
      } else {
        toast.error('Failed to create ticket');
      }
    } catch {
      toast.error('Failed to create ticket');
    }
  }

  async function handleReply() {
    if (!selectedTicket || !replyText.trim()) return;
    try {
      const res = await fetch(`/api/support/tickets/${selectedTicket.id}/replies`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: replyText, isInternal: false }),
      });
      if (res.ok) {
        toast.success('Reply sent');
        setReplyText('');
        // Refresh ticket detail
        openTicketDetail(selectedTicket);
      } else {
        toast.error('Failed to send reply');
      }
    } catch {
      toast.error('Failed to send reply');
    }
  }

  async function handleStatusChange(newStatus: string) {
    if (!selectedTicket) return;
    try {
      const res = await fetch(`/api/support/tickets/${selectedTicket.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        toast.success(`Status changed to ${newStatus}`);
        setSelectedTicket({ ...selectedTicket, status: newStatus });
        fetchTickets();
      }
    } catch {
      toast.error('Failed to update status');
    }
  }

  async function handlePriorityChange(newPriority: string) {
    if (!selectedTicket) return;
    try {
      const res = await fetch(`/api/support/tickets/${selectedTicket.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ priority: newPriority }),
      });
      if (res.ok) {
        toast.success(`Priority changed to ${newPriority}`);
        setSelectedTicket({ ...selectedTicket, priority: newPriority });
        fetchTickets();
      }
    } catch {
      toast.error('Failed to update priority');
    }
  }

  const totalPages = Math.ceil(total / limit);

  const priorityColors: Record<string, string> = {
    urgent: 'bg-red-100 text-red-800 dark:bg-red-950/30 dark:text-red-400',
    high: 'bg-orange-100 text-orange-800 dark:bg-orange-950/30 dark:text-orange-400',
    medium: 'bg-amber-100 text-amber-800 dark:bg-amber-950/30 dark:text-amber-400',
    low: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400',
  };

  const filteredTickets = tickets.filter(
    (t) => !search || t.subject.toLowerCase().includes(search.toLowerCase()) || t.id.includes(search)
  );

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex gap-2 flex-wrap">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input placeholder="Search tickets..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
          </div>
          <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setPage(1); }}>
            <SelectTrigger className="w-[140px]"><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="open">Open</SelectItem>
              <SelectItem value="in_progress">In Progress</SelectItem>
              <SelectItem value="resolved">Resolved</SelectItem>
              <SelectItem value="closed">Closed</SelectItem>
            </SelectContent>
          </Select>
          <Select value={priorityFilter} onValueChange={(v) => { setPriorityFilter(v); setPage(1); }}>
            <SelectTrigger className="w-[130px]"><SelectValue placeholder="Priority" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Priority</SelectItem>
              <SelectItem value="urgent">Urgent</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="low">Low</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setCreateOpen(true)}>
          <Plus className="mr-2 size-4" /> New Ticket
        </Button>
      </div>

      {/* Tickets Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Subject</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="w-[60px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    {Array.from({ length: 8 }).map((_, j) => (
                      <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>
                    ))}
                  </TableRow>
                ))
              ) : filteredTickets.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                    <Ticket className="mx-auto mb-2 size-8 opacity-20" />
                    No tickets found
                  </TableCell>
                </TableRow>
              ) : (
                filteredTickets.map((ticket) => (
                  <TableRow key={ticket.id} className="cursor-pointer hover:bg-muted/50" onClick={() => openTicketDetail(ticket)}>
                    <TableCell className="font-mono text-xs">#{ticket.id.slice(0, 8)}</TableCell>
                    <TableCell className="font-medium text-sm max-w-[200px] truncate">{ticket.subject}</TableCell>
                    <TableCell className="text-sm">{ticket.user?.name || 'Unknown'}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={`text-xs capitalize ${priorityColors[ticket.priority] || ''}`}>{ticket.priority}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={`text-xs capitalize ${getStatusColor(ticket.status)}`}>{ticket.status.replace(/_/g, ' ')}</Badge>
                    </TableCell>
                    <TableCell className="text-sm capitalize">{ticket.category}</TableCell>
                    <TableCell className="text-sm text-muted-foreground whitespace-nowrap">{formatDateTime(ticket.createdAt)}</TableCell>
                    <TableCell>
                      <Button variant="ghost" size="icon" className="size-7" onClick={(e) => { e.stopPropagation(); openTicketDetail(ticket); }}>
                        <Eye className="size-3.5" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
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
        </CardContent>
      </Card>

      {/* Create Ticket Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Create Ticket</DialogTitle>
            <DialogDescription>Create a ticket on behalf of a customer</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Customer ID *</Label>
              <Input value={createForm.userId} onChange={(e) => setCreateForm({ ...createForm, userId: e.target.value })} placeholder="Enter customer user ID" />
            </div>
            <div className="space-y-2">
              <Label>Subject *</Label>
              <Input value={createForm.subject} onChange={(e) => setCreateForm({ ...createForm, subject: e.target.value })} placeholder="Ticket subject" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={createForm.category} onValueChange={(v) => setCreateForm({ ...createForm, category: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="general">General</SelectItem>
                    <SelectItem value="order">Order Issue</SelectItem>
                    <SelectItem value="payment">Payment</SelectItem>
                    <SelectItem value="shipping">Shipping</SelectItem>
                    <SelectItem value="product">Product</SelectItem>
                    <SelectItem value="account">Account</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Priority</Label>
                <Select value={createForm.priority} onValueChange={(v) => setCreateForm({ ...createForm, priority: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
              <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleCreate}>Create Ticket</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Ticket Detail Dialog */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              Ticket #{selectedTicket?.id.slice(0, 8)}
              <Badge variant="secondary" className={`text-xs capitalize ${getStatusColor(selectedTicket?.status || '')}`}>{selectedTicket?.status?.replace(/_/g, ' ')}</Badge>
            </DialogTitle>
            <DialogDescription>{selectedTicket?.subject}</DialogDescription>
          </DialogHeader>
          {selectedTicket && (
            <div className="space-y-4">
              {/* Ticket Info */}
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><span className="text-muted-foreground">Customer:</span> <span className="font-medium">{selectedTicket.user?.name || 'Unknown'}</span></div>
                <div><span className="text-muted-foreground">Category:</span> <span className="capitalize">{selectedTicket.category}</span></div>
                <div>
                  <span className="text-muted-foreground">Priority:</span>{' '}
                  <Select value={selectedTicket.priority} onValueChange={handlePriorityChange}>
                    <SelectTrigger className="inline-flex w-auto h-7 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="urgent">Urgent</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <span className="text-muted-foreground">Status:</span>{' '}
                  <Select value={selectedTicket.status} onValueChange={handleStatusChange}>
                    <SelectTrigger className="inline-flex w-auto h-7 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="open">Open</SelectItem>
                      <SelectItem value="in_progress">In Progress</SelectItem>
                      <SelectItem value="resolved">Resolved</SelectItem>
                      <SelectItem value="closed">Closed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Separator />

              {/* Conversation Thread */}
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {(selectedTicket.replies || []).length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">No replies yet</p>
                ) : (
                  (selectedTicket.replies || []).map((reply) => (
                    <div key={reply.id} className={`flex gap-2 ${reply.isInternal ? 'bg-amber-50 dark:bg-amber-950/10 rounded-lg p-2' : ''}`}>
                      <Avatar className="size-7">
                        <AvatarFallback className="text-xs">{reply.user?.name?.charAt(0) || 'A'}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">{reply.user?.name || 'Agent'}</span>
                          {reply.isInternal && <Badge variant="secondary" className="text-xs bg-amber-100 text-amber-800 dark:bg-amber-950/30 dark:text-amber-400">Internal Note</Badge>}
                          <span className="text-xs text-muted-foreground">{formatDateTime(reply.createdAt)}</span>
                        </div>
                        <p className="text-sm mt-0.5">{reply.message}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Reply & Internal Note */}
              <div className="space-y-2">
                <Textarea value={replyText} onChange={(e) => setReplyText(e.target.value)} placeholder="Type your reply..." rows={3} />
                <div className="flex gap-2">
                  <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleReply} disabled={!replyText.trim()}>
                    <Send className="mr-2 size-4" /> Send Reply
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
