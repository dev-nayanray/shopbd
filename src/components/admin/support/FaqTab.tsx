'use client';

import {
  Plus,
  Trash2,
  Search,
  HelpCircle,
  Eye,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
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
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { getStatusColor } from '@/lib/utils-ecommerce';
import type { FaqItem } from './types';

const FAQ_CATEGORIES = ['general', 'orders', 'payments', 'shipping', 'returns', 'account', 'products'];

export function FaqTab() {
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewFaq, setPreviewFaq] = useState<FaqItem | null>(null);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [form, setForm] = useState<Partial<FaqItem>>({
    category: 'general',
    isActive: true,
    sortOrder: 0,
  });

  useEffect(() => {
    fetchFaqs();
  }, []);

  async function fetchFaqs() {
    setLoading(true);
    try {
      const res = await fetch('/api/support/faq');
      if (res.ok) {
        const json = await res.json();
        setFaqs(json.data || []);
      }
    } catch (error) {
      console.error('Failed to fetch FAQs:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    if (!form.question || !form.answer) {
      toast.error('Question and answer are required');
      return;
    }
    try {
      const res = await fetch('/api/support/faq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: form.question,
          answer: form.answer,
          category: form.category || 'general',
          sortOrder: form.sortOrder || 0,
          isActive: form.isActive !== false,
        }),
      });
      if (res.ok) {
        toast.success('FAQ created');
        setDialogOpen(false);
        setForm({ category: 'general', isActive: true, sortOrder: 0 });
        fetchFaqs();
      } else {
        toast.error('Failed to create FAQ');
      }
    } catch {
      toast.error('Failed to create FAQ');
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this FAQ?')) return;
    try {
      const res = await fetch(`/api/support/faq?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success('FAQ deleted');
        fetchFaqs();
      } else {
        toast.error('Failed to delete FAQ');
      }
    } catch {
      toast.error('Failed to delete FAQ');
    }
  }

  const filteredFaqs = faqs.filter((f) => {
    const matchSearch = !search || f.question.toLowerCase().includes(search.toLowerCase());
    const matchCategory = categoryFilter === 'all' || f.category === categoryFilter;
    return matchSearch && matchCategory;
  });

  const categoryColors: Record<string, string> = {
    general: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400',
    orders: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400',
    payments: 'bg-amber-100 text-amber-800 dark:bg-amber-950/30 dark:text-amber-400',
    shipping: 'bg-teal-100 text-teal-800 dark:bg-teal-950/30 dark:text-teal-400',
    returns: 'bg-rose-100 text-rose-800 dark:bg-rose-950/30 dark:text-rose-400',
    account: 'bg-violet-100 text-violet-800 dark:bg-violet-950/30 dark:text-violet-400',
    products: 'bg-orange-100 text-orange-800 dark:bg-orange-950/30 dark:text-orange-400',
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex gap-2 flex-wrap">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input placeholder="Search FAQs..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
          </div>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-[140px]"><SelectValue placeholder="Category" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {FAQ_CATEGORIES.map((cat) => (
                <SelectItem key={cat} value={cat} className="capitalize">{cat}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setDialogOpen(true)}>
          <Plus className="mr-2 size-4" /> Add FAQ
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Question</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Order</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-[100px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <TableRow key={i}>
                    {Array.from({ length: 5 }).map((_, j) => (
                      <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>
                    ))}
                  </TableRow>
                ))
              ) : filteredFaqs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                    <HelpCircle className="mx-auto mb-2 size-8 opacity-20" />
                    No FAQs found
                  </TableCell>
                </TableRow>
              ) : (
                filteredFaqs.map((faq) => (
                  <TableRow key={faq.id}>
                    <TableCell className="font-medium text-sm max-w-[300px] truncate">{faq.question}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={`text-xs capitalize ${categoryColors[faq.category] || ''}`}>{faq.category}</Badge>
                    </TableCell>
                    <TableCell className="text-sm">{faq.sortOrder}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={`text-xs ${getStatusColor(faq.isActive ? 'active' : 'inactive')}`}>
                        {faq.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="icon" className="size-7" onClick={() => { setPreviewFaq(faq); setPreviewOpen(true); }}>
                          <Eye className="size-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="size-7 text-red-600" onClick={() => handleDelete(faq.id)}>
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Create FAQ Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Create FAQ</DialogTitle>
            <DialogDescription>Add a new frequently asked question</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Question *</Label>
              <Input value={form.question || ''} onChange={(e) => setForm({ ...form, question: e.target.value })} placeholder="Enter the question" />
            </div>
            <div className="space-y-2">
              <Label>Answer *</Label>
              <Textarea value={form.answer || ''} onChange={(e) => setForm({ ...form, answer: e.target.value })} placeholder="Enter the answer" rows={4} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={form.category || 'general'} onValueChange={(v) => setForm({ ...form, category: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {FAQ_CATEGORIES.map((cat) => (
                      <SelectItem key={cat} value={cat} className="capitalize">{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Sort Order</Label>
                <Input type="number" value={form.sortOrder || 0} onChange={(e) => setForm({ ...form, sortOrder: parseInt(e.target.value) || 0 })} />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={form.isActive !== false} onCheckedChange={(c) => setForm({ ...form, isActive: c })} />
              <Label>Active</Label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleSave}>Create FAQ</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* FAQ Preview */}
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-base">{previewFaq?.question}</DialogTitle>
            <DialogDescription className="capitalize">{previewFaq?.category}</DialogDescription>
          </DialogHeader>
          {previewFaq && (
            <div className="space-y-3">
              <div className="rounded-lg border bg-muted/30 p-4">
                <p className="text-sm whitespace-pre-wrap">{previewFaq.answer}</p>
              </div>
              <div className="flex gap-2">
                <Badge variant="secondary" className={`text-xs capitalize ${categoryColors[previewFaq.category] || ''}`}>{previewFaq.category}</Badge>
                <Badge variant="secondary" className={`text-xs ${getStatusColor(previewFaq.isActive ? 'active' : 'inactive')}`}>{previewFaq.isActive ? 'Active' : 'Inactive'}</Badge>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
