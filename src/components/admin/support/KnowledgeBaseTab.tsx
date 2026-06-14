'use client';

import {
  Plus,
  Trash2,
  Search,
  BookOpen,
  Eye,
  BarChart3,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { formatDate } from '@/lib/utils-ecommerce';
import type { KnowledgeBaseArticle } from './types';

const KB_CATEGORIES = ['getting-started', 'account', 'orders', 'payments', 'shipping', 'returns', 'api', 'troubleshooting'];

export function KnowledgeBaseTab() {
  const [articles, setArticles] = useState<KnowledgeBaseArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewArticle, setPreviewArticle] = useState<KnowledgeBaseArticle | null>(null);
  const [analyticsOpen, setAnalyticsOpen] = useState(false);
  const [analyticsArticle, setAnalyticsArticle] = useState<KnowledgeBaseArticle | null>(null);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [form, setForm] = useState<Partial<KnowledgeBaseArticle>>({
    category: 'getting-started',
    status: 'published',
  });

  useEffect(() => {
    fetchArticles();
  }, []);

  async function fetchArticles() {
    setLoading(true);
    try {
      const res = await fetch('/api/support/knowledge-base');
      if (res.ok) {
        const json = await res.json();
        setArticles(json.data || []);
      }
    } catch (error) {
      console.error('Failed to fetch KB articles:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    if (!form.title || !form.slug || !form.content) {
      toast.error('Title, slug, and content are required');
      return;
    }
    try {
      const res = await fetch('/api/support/knowledge-base', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: form.title,
          slug: form.slug,
          content: form.content,
          category: form.category || 'getting-started',
          status: form.status || 'published',
        }),
      });
      if (res.ok) {
        toast.success('Article created');
        setDialogOpen(false);
        setForm({ category: 'getting-started', status: 'published' });
        fetchArticles();
      } else {
        toast.error('Failed to create article');
      }
    } catch {
      toast.error('Failed to create article');
    }
  }

  async function handleDelete(slug: string) {
    if (!confirm('Delete this article?')) return;
    try {
      const res = await fetch(`/api/support/knowledge-base/${slug}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success('Article deleted');
        fetchArticles();
      } else {
        toast.error('Failed to delete article');
      }
    } catch {
      toast.error('Failed to delete article');
    }
  }

  const filteredArticles = articles.filter((a) => {
    const matchSearch = !search || a.title.toLowerCase().includes(search.toLowerCase());
    const matchCategory = categoryFilter === 'all' || a.category === categoryFilter;
    return matchSearch && matchCategory;
  });

  // Category tree for display
  const categories = [...new Set(articles.map((a) => a.category))];

  const statusStyles: Record<string, string> = {
    published: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400',
    draft: 'bg-amber-100 text-amber-800 dark:bg-amber-950/30 dark:text-amber-400',
    archived: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400',
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex gap-2 flex-wrap">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input placeholder="Search articles..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
          </div>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-[160px]"><SelectValue placeholder="Category" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map((cat) => (
                <SelectItem key={cat} value={cat} className="capitalize">{cat.replace(/-/g, ' ')}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setDialogOpen(true)}>
          <Plus className="mr-2 size-4" /> Add Article
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-4">
        {/* Category Tree */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-sm">Categories</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              <button
                className={`w-full text-left px-2 py-1.5 rounded text-sm ${categoryFilter === 'all' ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600' : 'hover:bg-muted/50'}`}
                onClick={() => setCategoryFilter('all')}
              >
                All ({articles.length})
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  className={`w-full text-left px-2 py-1.5 rounded text-sm capitalize ${categoryFilter === cat ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600' : 'hover:bg-muted/50'}`}
                  onClick={() => setCategoryFilter(cat)}
                >
                  {cat.replace(/-/g, ' ')} ({articles.filter((a) => a.category === cat).length})
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Articles List */}
        <Card className="lg:col-span-3">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Views</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Updated</TableHead>
                  <TableHead className="w-[100px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <TableRow key={i}>
                      {Array.from({ length: 6 }).map((_, j) => (
                        <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : filteredArticles.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      <BookOpen className="mx-auto mb-2 size-8 opacity-20" />
                      No articles found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredArticles.map((article) => (
                    <TableRow key={article.id}>
                      <TableCell className="font-medium text-sm max-w-[200px] truncate">{article.title}</TableCell>
                      <TableCell className="text-sm capitalize">{article.category?.replace(/-/g, ' ')}</TableCell>
                      <TableCell className="text-sm">{article.views || 0}</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={`text-xs capitalize ${statusStyles[article.status] || ''}`}>{article.status}</Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">{formatDate(article.updatedAt || article.createdAt)}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Button variant="ghost" size="icon" className="size-7" onClick={() => { setPreviewArticle(article); setPreviewOpen(true); }}>
                            <Eye className="size-3.5" />
                          </Button>
                          <Button variant="ghost" size="icon" className="size-7" onClick={() => { setAnalyticsArticle(article); setAnalyticsOpen(true); }}>
                            <BarChart3 className="size-3.5" />
                          </Button>
                          <Button variant="ghost" size="icon" className="size-7 text-red-600" onClick={() => handleDelete(article.slug)}>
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
      </div>

      {/* Create Article Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create Article</DialogTitle>
            <DialogDescription>Add a new knowledge base article</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Title *</Label>
                <Input value={form.title || ''} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Article title" />
              </div>
              <div className="space-y-2">
                <Label>Slug *</Label>
                <Input value={form.slug || ''} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="article-slug" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={form.category || 'getting-started'} onValueChange={(v) => setForm({ ...form, category: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {KB_CATEGORIES.map((cat) => (
                      <SelectItem key={cat} value={cat} className="capitalize">{cat.replace(/-/g, ' ')}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={form.status || 'published'} onValueChange={(v) => setForm({ ...form, status: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="published">Published</SelectItem>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="archived">Archived</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Content *</Label>
              <Textarea value={form.content || ''} onChange={(e) => setForm({ ...form, content: e.target.value })} placeholder="Article content (HTML supported)" rows={10} />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleSave}>Create Article</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Article Preview */}
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{previewArticle?.title}</DialogTitle>
            <DialogDescription className="capitalize">{previewArticle?.category?.replace(/-/g, ' ')} &mdash; /{previewArticle?.slug}</DialogDescription>
          </DialogHeader>
          {previewArticle && (
            <div className="space-y-3">
              <div className="flex gap-2">
                <Badge variant="secondary" className={`text-xs capitalize ${statusStyles[previewArticle.status] || ''}`}>{previewArticle.status}</Badge>
                <Badge variant="secondary" className="text-xs">{previewArticle.views} views</Badge>
              </div>
              <div className="rounded-lg border bg-muted/30 p-4">
                <div className="prose prose-sm dark:prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: previewArticle.content }} />
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Article Analytics */}
      <Dialog open={analyticsOpen} onOpenChange={setAnalyticsOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Article Analytics</DialogTitle>
            <DialogDescription>{analyticsArticle?.title}</DialogDescription>
          </DialogHeader>
          {analyticsArticle && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Card>
                <CardContent className="p-4 text-center">
                  <p className="text-2xl font-bold">{analyticsArticle.views || 0}</p>
                  <p className="text-xs text-muted-foreground">Total Views</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <p className="text-2xl font-bold">{analyticsArticle.helpfulVotes || 0}</p>
                  <p className="text-xs text-muted-foreground">Helpful Votes</p>
                </CardContent>
              </Card>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
