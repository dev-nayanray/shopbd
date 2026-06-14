'use client';

import {
  Plus, Search, Upload, Download, Star, MoreHorizontal,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { formatCurrency, formatDateShort, formatRelativeTime } from './types';
import type { CrmContact } from './types';

const LIFECYCLE_COLORS: Record<string, string> = {
  subscriber: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
  lead: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
  mql: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-950 dark:text-cyan-300',
  sql: 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300',
  opportunity: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
  customer: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
  evangelist: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200',
};

const STATUS_COLORS: Record<string, string> = {
  active: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
  inactive: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
  churned: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300',
  disqualified: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
};

export function CrmContacts() {
  const [contacts, setContacts] = useState<CrmContact[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [showCreate, setShowCreate] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedContact, setSelectedContact] = useState<CrmContact | null>(null);
  const limit = 15;
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', phone: '', company: '', type: 'lead', source: '', industry: '' });

  useEffect(() => { fetchContacts(); }, [page, search, typeFilter, statusFilter]);

  async function fetchContacts() {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: page.toString(), limit: limit.toString() });
      if (search) params.set('search', search);
      if (typeFilter) params.set('type', typeFilter);
      if (statusFilter) params.set('status', statusFilter);
      const res = await fetch(`/api/crm/contacts?${params}`);
      if (res.ok) {
        const json = await res.json();
        setContacts(json.contacts || json.data || []);
        setTotal(json.total || 0);
      }
    } catch { console.error('Failed to fetch contacts'); }
    finally { setLoading(false); }
  }

  async function handleCreate() {
    if (!form.firstName || !form.email) { toast.error('Name and email required'); return; }
    try {
      const res = await fetch('/api/crm/contacts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.ok) { toast.success('Contact created'); setShowCreate(false); fetchContacts(); setForm({ firstName: '', lastName: '', email: '', phone: '', company: '', type: 'lead', source: '', industry: '' }); }
    } catch { toast.error('Failed to create contact'); }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search contacts..." className="pl-10" />
        </div>
        <Select value={typeFilter} onValueChange={(v) => { setTypeFilter(v === 'all' ? '' : v); setPage(1); }}>
          <SelectTrigger className="w-[140px]"><SelectValue placeholder="Type" /></SelectTrigger>
          <SelectContent><SelectItem value="all">All Types</SelectItem><SelectItem value="lead">Lead</SelectItem><SelectItem value="prospect">Prospect</SelectItem><SelectItem value="customer">Customer</SelectItem><SelectItem value="partner">Partner</SelectItem></SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v === 'all' ? '' : v); setPage(1); }}>
          <SelectTrigger className="w-[140px]"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent><SelectItem value="all">All Status</SelectItem><SelectItem value="active">Active</SelectItem><SelectItem value="inactive">Inactive</SelectItem><SelectItem value="churned">Churned</SelectItem></SelectContent>
        </Select>
        <Button variant="outline" size="icon"><Upload className="size-4" /></Button>
        <Button variant="outline" size="icon"><Download className="size-4" /></Button>
        <Button onClick={() => setShowCreate(true)} className="bg-emerald-600 hover:bg-emerald-700"><Plus className="size-4 mr-1" /> Add Contact</Button>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-3">{Array.from({ length: 10 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
          ) : contacts.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground">No contacts found</div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead><TableHead>Email</TableHead><TableHead>Phone</TableHead><TableHead>Company</TableHead><TableHead>Status</TableHead><TableHead>Source</TableHead><TableHead>Score</TableHead><TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {contacts.map((c) => (
                    <TableRow key={c.id} className="cursor-pointer hover:bg-muted/50" onClick={() => { setSelectedContact(c); setDetailOpen(true); }}>
                      <TableCell className="font-medium">{c.firstName} {c.lastName}</TableCell>
                      <TableCell className="text-sm">{c.email}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{c.phone || '—'}</TableCell>
                      <TableCell className="text-sm">{c.company || '—'}</TableCell>
                      <TableCell><Badge className={STATUS_COLORS[c.status] || ''}>{c.status}</Badge></TableCell>
                      <TableCell className="text-sm text-muted-foreground capitalize">{c.source || '—'}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Star className={`size-3 ${c.leadScore > 50 ? 'text-emerald-500 fill-emerald-500' : 'text-muted-foreground'}`} />
                          <span className="text-sm">{c.leadScore}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="size-8" onClick={(e) => e.stopPropagation()}><MoreHorizontal className="size-4" /></Button></DropdownMenuTrigger>
                          <DropdownMenuContent>
                            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); setSelectedContact(c); setDetailOpen(true); }}>View</DropdownMenuItem>
                            <DropdownMenuItem onClick={(e) => e.stopPropagation()}>Edit</DropdownMenuItem>
                            <DropdownMenuItem className="text-red-600" onClick={(e) => e.stopPropagation()}>Delete</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[80vh]">
          <DialogHeader><DialogTitle>Contact Details</DialogTitle></DialogHeader>
          {selectedContact && (
            <div className="space-y-4 overflow-y-auto max-h-[60vh]">
              <div className="flex items-center gap-4">
                <div className="size-12 rounded-full bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center text-emerald-700 dark:text-emerald-300 text-lg font-bold">
                  {selectedContact.firstName[0]}{selectedContact.lastName[0]}
                </div>
                <div>
                  <p className="font-semibold text-lg">{selectedContact.firstName} {selectedContact.lastName}</p>
                  <p className="text-sm text-muted-foreground">{selectedContact.email}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div><span className="text-muted-foreground">Company:</span> <span className="font-medium">{selectedContact.company || '—'}</span></div>
                <div><span className="text-muted-foreground">Phone:</span> <span className="font-medium">{selectedContact.phone || '—'}</span></div>
                <div><span className="text-muted-foreground">Type:</span> <Badge variant="outline" className="capitalize">{selectedContact.type}</Badge></div>
                <div><span className="text-muted-foreground">Status:</span> <Badge className={STATUS_COLORS[selectedContact.status] || ''}>{selectedContact.status}</Badge></div>
                <div><span className="text-muted-foreground">Lifecycle:</span> <Badge className={LIFECYCLE_COLORS[selectedContact.lifecycleStage] || ''}>{selectedContact.lifecycleStage}</Badge></div>
                <div><span className="text-muted-foreground">Lead Score:</span> <span className="font-medium">{selectedContact.leadScore}</span></div>
                <div><span className="text-muted-foreground">Value:</span> <span className="font-medium">{formatCurrency(selectedContact.value)}</span></div>
                <div><span className="text-muted-foreground">Source:</span> <span className="font-medium capitalize">{selectedContact.source || '—'}</span></div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader><DialogTitle>Add Contact</DialogTitle><DialogDescription>Create a new CRM contact</DialogDescription></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>First Name</Label><Input value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} /></div>
              <div className="space-y-2"><Label>Last Name</Label><Input value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Email</Label><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
              <div className="space-y-2"><Label>Phone</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Company</Label><Input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} /></div>
              <div className="space-y-2"><Label>Type</Label>
                <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="lead">Lead</SelectItem><SelectItem value="prospect">Prospect</SelectItem><SelectItem value="customer">Customer</SelectItem><SelectItem value="partner">Partner</SelectItem></SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Source</Label>
                <Select value={form.source} onValueChange={(v) => setForm({ ...form, source: v })}>
                  <SelectTrigger><SelectValue placeholder="Select source" /></SelectTrigger>
                  <SelectContent><SelectItem value="organic">Organic</SelectItem><SelectItem value="referral">Referral</SelectItem><SelectItem value="ads">Ads</SelectItem><SelectItem value="social">Social</SelectItem><SelectItem value="manual">Manual</SelectItem></SelectContent>
                </Select>
              </div>
              <div className="space-y-2"><Label>Industry</Label><Input value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })} placeholder="e.g. Technology" /></div>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setShowCreate(false)}>Cancel</Button>
            <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleCreate}>Add Contact</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
