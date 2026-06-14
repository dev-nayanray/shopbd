'use client';

import {
  Pencil,
  Plus,
  Trash2,
  Eye,
  Search,
  FileText,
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
import { formatDate, getStatusColor } from '@/lib/utils-ecommerce';
import type { CmsPage } from './types';

export function PagesTab() {
  const [pages, setPages] = useState<CmsPage[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewPage, setPreviewPage] = useState<CmsPage | null>(null);
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Partial<CmsPage>>({
    isActive: true,
    showInMenu: false,
    template: 'default',
  });

  useEffect(() => {
    fetchPages();
  }, []);

  async function fetchPages() {
    setLoading(true);
    try {
      const res = await fetch('/api/cms/pages');
      if (res.ok) {
        const json = await res.json();
        setPages(json.data || []);
      }
    } catch (error) {
      console.error('Failed to fetch pages:', error);
    } finally {
      setLoading(false);
    }
  }

  function openCreate() {
    setEditingId(null);
    setForm({
      isActive: true,
      showInMenu: false,
      template: 'default',
      title: '',
      slug: '',
      content: '',
      metaTitle: '',
      metaDescription: '',
    });
    setDialogOpen(true);
  }

  function openEdit(page: CmsPage) {
    setEditingId(page.id);
    setForm({
      title: page.title,
      slug: page.slug,
      content: page.content,
      template: page.template,
      metaTitle: page.metaTitle || '',
      metaDescription: page.metaDescription || '',
      isActive: page.isActive,
      showInMenu: page.showInMenu,
    });
    setDialogOpen(true);
  }

  async function handleSave() {
    if (!form.title || !form.slug || !form.content) {
      toast.error('Title, slug, and content are required');
      return;
    }
    try {
      const payload = {
        title: form.title,
        slug: form.slug,
        content: form.content,
        template: form.template || 'default',
        metaTitle: form.metaTitle || null,
        metaDescription: form.metaDescription || null,
        isActive: form.isActive !== false,
        showInMenu: form.showInMenu || false,
      };

      let res: Response;
      if (editingId) {
        res = await fetch(`/api/cms/pages/${editingId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch('/api/cms/pages', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      }

      if (res.ok) {
        toast.success(editingId ? 'Page updated successfully' : 'Page created successfully');
        setDialogOpen(false);
        setEditingId(null);
        setForm({ isActive: true, showInMenu: false, template: 'default' });
        fetchPages();
      } else {
        const json = await res.json();
        toast.error(json.error || (editingId ? 'Failed to update page' : 'Failed to create page'));
      }
    } catch {
      toast.error(editingId ? 'Failed to update page' : 'Failed to create page');
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Are you sure you want to delete this page?')) return;
    try {
      const res = await fetch(`/api/cms/pages/${id}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success('Page deleted');
        fetchPages();
      } else {
        toast.error('Failed to delete page');
      }
    } catch {
      toast.error('Failed to delete page');
    }
  }

  function openPreview(page: CmsPage) {
    setPreviewPage(page);
    setPreviewOpen(true);
  }

  const filteredPages = pages.filter(
    (p) =>
      !search ||
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.slug.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="Search pages..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={openCreate}>
          <Plus className="mr-2 size-4" /> Add Page
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Slug</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>In Menu</TableHead>
                <TableHead>Updated</TableHead>
                <TableHead className="w-[120px]">Actions</TableHead>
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
              ) : filteredPages.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    <FileText className="mx-auto mb-2 size-8 opacity-20" />
                    No pages found
                  </TableCell>
                </TableRow>
              ) : (
                filteredPages.map((page) => (
                  <TableRow key={page.id}>
                    <TableCell className="font-medium text-sm">{page.title}</TableCell>
                    <TableCell className="text-sm font-mono text-muted-foreground">/{page.slug}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={`text-xs ${getStatusColor(page.isActive ? 'active' : 'inactive')}`}>
                        {page.isActive ? 'Published' : 'Draft'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {page.showInMenu ? (
                        <Badge variant="secondary" className="text-xs bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400">Yes</Badge>
                      ) : (
                        <span className="text-sm text-muted-foreground">No</span>
                      )}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{formatDate(page.updatedAt || page.createdAt)}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="icon" className="size-7" onClick={() => openPreview(page)}>
                          <Eye className="size-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="size-7" onClick={() => openEdit(page)}>
                          <Pencil className="size-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="size-7 text-red-600" onClick={() => handleDelete(page.id)}>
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

      {/* Create/Edit Page Dialog */}
      <Dialog open={dialogOpen} onOpenChange={(open) => {
        setDialogOpen(open);
        if (!open) setEditingId(null);
      }}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Edit Page' : 'Create Page'}</DialogTitle>
            <DialogDescription>{editingId ? 'Update page details' : 'Add a new page to your store'}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Title *</Label>
                <Input value={form.title || ''} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Page title" />
              </div>
              <div className="space-y-2">
                <Label>Slug *</Label>
                <Input value={form.slug || ''} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="page-slug" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Content *</Label>
              <Textarea value={form.content || ''} onChange={(e) => setForm({ ...form, content: e.target.value })} placeholder="Page content (HTML supported)" rows={8} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Template</Label>
                <Select value={form.template || 'default'} onValueChange={(v) => setForm({ ...form, template: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="default">Default</SelectItem>
                    <SelectItem value="fullwidth">Full Width</SelectItem>
                    <SelectItem value="sidebar">With Sidebar</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Meta Title</Label>
                <Input value={form.metaTitle || ''} onChange={(e) => setForm({ ...form, metaTitle: e.target.value })} placeholder="SEO title" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Meta Description</Label>
              <Textarea value={form.metaDescription || ''} onChange={(e) => setForm({ ...form, metaDescription: e.target.value })} placeholder="SEO description" rows={2} />
            </div>
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <Switch checked={form.isActive !== false} onCheckedChange={(c) => setForm({ ...form, isActive: c })} />
                <Label>Published</Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch checked={form.showInMenu || false} onCheckedChange={(c) => setForm({ ...form, showInMenu: c })} />
                <Label>Show in Menu</Label>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => { setDialogOpen(false); setEditingId(null); }}>Cancel</Button>
              <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleSave}>
                {editingId ? 'Update Page' : 'Create Page'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Preview Dialog */}
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{previewPage?.title}</DialogTitle>
            <DialogDescription>/{previewPage?.slug}</DialogDescription>
          </DialogHeader>
          {previewPage && (
            <div className="space-y-4">
              <div className="flex gap-2">
                <Badge variant="secondary" className={`text-xs ${getStatusColor(previewPage.isActive ? 'active' : 'inactive')}`}>
                  {previewPage.isActive ? 'Published' : 'Draft'}
                </Badge>
                <Badge variant="secondary" className="text-xs capitalize">{previewPage.template}</Badge>
              </div>
              <div className="rounded-lg border bg-muted/30 p-4">
                <div className="prose prose-sm dark:prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: previewPage.content }} />
              </div>
              {previewPage.metaTitle && (
                <div className="text-sm">
                  <span className="text-muted-foreground">Meta Title:</span> {previewPage.metaTitle}
                </div>
              )}
              {previewPage.metaDescription && (
                <div className="text-sm">
                  <span className="text-muted-foreground">Meta Description:</span> {previewPage.metaDescription}
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
