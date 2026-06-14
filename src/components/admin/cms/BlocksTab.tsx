'use client';

import {
  Pencil,
  Plus,
  Trash2,
  Eye,
  Search,
  LayoutGrid,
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
import type { CmsBlock } from './types';

export function BlocksTab() {
  const [blocks, setBlocks] = useState<CmsBlock[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewBlock, setPreviewBlock] = useState<CmsBlock | null>(null);
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Partial<CmsBlock>>({
    isActive: true,
    type: 'html',
  });

  useEffect(() => {
    fetchBlocks();
  }, []);

  async function fetchBlocks() {
    setLoading(true);
    try {
      const res = await fetch('/api/cms/blocks');
      if (res.ok) {
        const json = await res.json();
        setBlocks(json.data || []);
      }
    } catch (error) {
      console.error('Failed to fetch blocks:', error);
    } finally {
      setLoading(false);
    }
  }

  function openCreate() {
    setEditingId(null);
    setForm({
      isActive: true,
      type: 'html',
      name: '',
      identifier: '',
      content: '',
    });
    setDialogOpen(true);
  }

  function openEdit(block: CmsBlock) {
    setEditingId(block.id);
    setForm({
      name: block.name,
      identifier: block.identifier,
      content: block.content,
      type: block.type,
      isActive: block.isActive,
    });
    setDialogOpen(true);
  }

  async function handleSave() {
    if (!form.name || !form.identifier || !form.content) {
      toast.error('Name, identifier, and content are required');
      return;
    }
    try {
      const payload = {
        name: form.name,
        identifier: form.identifier,
        content: form.content,
        type: form.type || 'html',
        isActive: form.isActive !== false,
      };

      let res: Response;
      if (editingId) {
        res = await fetch(`/api/cms/blocks/${editingId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch('/api/cms/blocks', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      }

      if (res.ok) {
        toast.success(editingId ? 'Block updated successfully' : 'Block created successfully');
        setDialogOpen(false);
        setEditingId(null);
        setForm({ isActive: true, type: 'html' });
        fetchBlocks();
      } else {
        const json = await res.json();
        toast.error(json.error || (editingId ? 'Failed to update block' : 'Failed to create block'));
      }
    } catch {
      toast.error(editingId ? 'Failed to update block' : 'Failed to create block');
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Are you sure you want to delete this block?')) return;
    try {
      const res = await fetch(`/api/cms/blocks/${id}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success('Block deleted');
        fetchBlocks();
      } else {
        toast.error('Failed to delete block');
      }
    } catch {
      toast.error('Failed to delete block');
    }
  }

  function openPreview(block: CmsBlock) {
    setPreviewBlock(block);
    setPreviewOpen(true);
  }

  const filteredBlocks = blocks.filter(
    (b) =>
      !search ||
      b.name.toLowerCase().includes(search.toLowerCase()) ||
      b.identifier.toLowerCase().includes(search.toLowerCase())
  );

  const typeBadgeColors: Record<string, string> = {
    html: 'bg-orange-100 text-orange-800 dark:bg-orange-950/30 dark:text-orange-400',
    text: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400',
    code: 'bg-violet-100 text-violet-800 dark:bg-violet-950/30 dark:text-violet-400',
    markdown: 'bg-teal-100 text-teal-800 dark:bg-teal-950/30 dark:text-teal-400',
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input placeholder="Search blocks..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={openCreate}>
          <Plus className="mr-2 size-4" /> Add Block
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Identifier</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Active</TableHead>
                <TableHead>Updated</TableHead>
                <TableHead className="w-[120px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <TableRow key={i}>
                    {Array.from({ length: 6 }).map((_, j) => (
                      <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>
                    ))}
                  </TableRow>
                ))
              ) : filteredBlocks.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    <LayoutGrid className="mx-auto mb-2 size-8 opacity-20" />
                    No blocks found
                  </TableCell>
                </TableRow>
              ) : (
                filteredBlocks.map((block) => (
                  <TableRow key={block.id}>
                    <TableCell className="font-medium text-sm">{block.name}</TableCell>
                    <TableCell className="text-sm font-mono text-muted-foreground">{block.identifier}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={`text-xs uppercase ${typeBadgeColors[block.type] || ''}`}>
                        {block.type}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={`text-xs ${getStatusColor(block.isActive ? 'active' : 'inactive')}`}>
                        {block.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{formatDate(block.updatedAt || block.createdAt)}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="icon" className="size-7" onClick={() => openPreview(block)}>
                          <Eye className="size-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="size-7" onClick={() => openEdit(block)}>
                          <Pencil className="size-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="size-7 text-red-600" onClick={() => handleDelete(block.id)}>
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

      {/* Create/Edit Block Dialog */}
      <Dialog open={dialogOpen} onOpenChange={(open) => {
        setDialogOpen(open);
        if (!open) setEditingId(null);
      }}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Edit Block' : 'Create Block'}</DialogTitle>
            <DialogDescription>{editingId ? 'Update content block details' : 'Add a new content block'}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Name *</Label>
                <Input value={form.name || ''} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Block name" />
              </div>
              <div className="space-y-2">
                <Label>Identifier *</Label>
                <Input value={form.identifier || ''} onChange={(e) => setForm({ ...form, identifier: e.target.value })} placeholder="block-identifier" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Type</Label>
              <Select value={form.type || 'html'} onValueChange={(v) => setForm({ ...form, type: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="html">HTML</SelectItem>
                  <SelectItem value="text">Plain Text</SelectItem>
                  <SelectItem value="code">Code</SelectItem>
                  <SelectItem value="markdown">Markdown</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Content *</Label>
              <Textarea
                value={form.content || ''}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                placeholder={form.type === 'html' ? 'HTML content...' : form.type === 'code' ? 'Code content...' : 'Block content...'}
                rows={10}
                className="font-mono text-sm"
              />
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={form.isActive !== false} onCheckedChange={(c) => setForm({ ...form, isActive: c })} />
              <Label>Active</Label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => { setDialogOpen(false); setEditingId(null); }}>Cancel</Button>
              <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleSave}>
                {editingId ? 'Update Block' : 'Create Block'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Preview Dialog */}
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{previewBlock?.name}</DialogTitle>
            <DialogDescription>{previewBlock?.identifier} &mdash; {previewBlock?.type}</DialogDescription>
          </DialogHeader>
          {previewBlock && (
            <div className="space-y-3">
              <div className="flex gap-2">
                <Badge variant="secondary" className={`text-xs uppercase ${typeBadgeColors[previewBlock.type] || ''}`}>
                  {previewBlock.type}
                </Badge>
                <Badge variant="secondary" className={`text-xs ${getStatusColor(previewBlock.isActive ? 'active' : 'inactive')}`}>
                  {previewBlock.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </div>
              <div className="rounded-lg border bg-muted/30 p-4">
                {previewBlock.type === 'html' ? (
                  <div className="prose prose-sm dark:prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: previewBlock.content }} />
                ) : previewBlock.type === 'code' ? (
                  <pre className="text-xs font-mono overflow-auto max-h-[400px]">{previewBlock.content}</pre>
                ) : (
                  <p className="text-sm whitespace-pre-wrap">{previewBlock.content}</p>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
