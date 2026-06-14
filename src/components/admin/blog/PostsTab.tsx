'use client';

import { Plus, Search, Edit3, Trash2, Eye, MoreHorizontal } from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { formatDate } from '@/lib/utils-ecommerce';
import type { BlogPostItem, BlogCategoryItem } from './types';

interface PostsTabProps {
  posts: BlogPostItem[];
  categories: BlogCategoryItem[];
  loading: boolean;
  onRefresh: () => void;
}

export default function PostsTab({ posts, categories, loading, onRefresh }: PostsTabProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<BlogPostItem | null>(null);
  const [previewPost, setPreviewPost] = useState<BlogPostItem | null>(null);

  // Form state
  const [formTitle, setFormTitle] = useState('');
  const [formSlug, setFormSlug] = useState('');
  const [formContent, setFormContent] = useState('');
  const [formExcerpt, setFormExcerpt] = useState('');
  const [formCategory, setFormCategory] = useState('');
  const [formTags, setFormTags] = useState('');
  const [formImage, setFormImage] = useState('');
  const [formMetaTitle, setFormMetaTitle] = useState('');
  const [formMetaDesc, setFormMetaDesc] = useState('');
  const [formStatus, setFormStatus] = useState<'draft' | 'published'>('draft');

  const filtered = posts.filter(p => {
    const matchSearch = p.title.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || p.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const openCreate = () => {
    setEditingPost(null);
    setFormTitle('');
    setFormSlug('');
    setFormContent('');
    setFormExcerpt('');
    setFormCategory('');
    setFormTags('');
    setFormImage('');
    setFormMetaTitle('');
    setFormMetaDesc('');
    setFormStatus('draft');
    setDialogOpen(true);
  };

  const openEdit = (post: BlogPostItem) => {
    setEditingPost(post);
    setFormTitle(post.title);
    setFormSlug(post.slug);
    setFormContent(post.content);
    setFormExcerpt(post.excerpt || '');
    setFormCategory(post.categoryId || '');
    setFormTags(post.tags.join(', '));
    setFormImage(post.featuredImage || '');
    setFormMetaTitle(post.metaTitle || '');
    setFormMetaDesc(post.metaDescription || '');
    setFormStatus(post.status === 'archived' ? 'draft' : post.status);
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!formTitle || !formContent) {
      toast.error('Title and content are required');
      return;
    }
    try {
      const payload = {
        title: formTitle,
        slug: formSlug || formTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
        content: formContent,
        excerpt: formExcerpt || null,
        categoryId: formCategory || null,
        tags: formTags ? formTags.split(',').map(t => t.trim()).filter(Boolean) : [],
        featuredImage: formImage || null,
        metaTitle: formMetaTitle || null,
        metaDescription: formMetaDesc || null,
        status: formStatus,
      };

      const url = editingPost ? `/api/admin/blog/posts/${editingPost.id}` : '/api/admin/blog/posts';
      const method = editingPost ? 'PUT' : 'POST';

      const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      if (res.ok) {
        toast.success(editingPost ? 'Post updated' : 'Post created');
        setDialogOpen(false);
        onRefresh();
      } else {
        toast.error('Failed to save post');
      }
    } catch {
      toast.error('Failed to save post');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/blog/posts/${id}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success('Post deleted');
        onRefresh();
      }
    } catch {
      toast.error('Failed to delete post');
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16" />)}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2 flex-1 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-initial">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search posts..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 sm:w-[250px]" />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[130px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="published">Published</SelectItem>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="archived">Archived</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button onClick={openCreate} className="bg-emerald-600 hover:bg-emerald-700">
          <Plus className="h-4 w-4 mr-2" /> New Post
        </Button>
      </div>

      {/* Post List Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto max-h-[500px] overflow-y-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Author</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Views</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="w-[80px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-muted-foreground py-8">No posts found</TableCell>
                  </TableRow>
                ) : (
                  filtered.map((post) => (
                    <TableRow key={post.id}>
                      <TableCell className="font-medium max-w-[200px] truncate">{post.title}</TableCell>
                      <TableCell><Badge variant="secondary" className="text-xs">{post.categoryName || 'None'}</Badge></TableCell>
                      <TableCell className="text-muted-foreground text-sm">{post.authorName}</TableCell>
                      <TableCell>
                        <Badge variant={post.status === 'published' ? 'default' : post.status === 'draft' ? 'secondary' : 'outline'} className="text-xs">
                          {post.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">{post.viewCount}</TableCell>
                      <TableCell className="text-muted-foreground text-xs">{formatDate(post.createdAt)}</TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => { setPreviewPost(post); setPreviewOpen(true); }}>
                              <Eye className="h-4 w-4 mr-2" /> Preview
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => openEdit(post)}>
                              <Edit3 className="h-4 w-4 mr-2" /> Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleDelete(post.id)} className="text-red-600">
                              <Trash2 className="h-4 w-4 mr-2" /> Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Create/Edit Post Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingPost ? 'Edit Post' : 'Create Post'}</DialogTitle>
            <DialogDescription>{editingPost ? 'Update blog post details' : 'Add a new blog post'}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Title</Label>
                <Input value={formTitle} onChange={(e) => { setFormTitle(e.target.value); setFormSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')); }} placeholder="Post title" />
              </div>
              <div className="space-y-2">
                <Label>Slug</Label>
                <Input value={formSlug} onChange={(e) => setFormSlug(e.target.value)} placeholder="post-url-slug" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Content</Label>
              <Textarea value={formContent} onChange={(e) => setFormContent(e.target.value)} placeholder="Write your post content..." rows={8} />
            </div>
            <div className="space-y-2">
              <Label>Excerpt</Label>
              <Textarea value={formExcerpt} onChange={(e) => setFormExcerpt(e.target.value)} placeholder="Brief summary..." rows={2} />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={formCategory} onValueChange={setFormCategory}>
                  <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={formStatus} onValueChange={(v) => setFormStatus(v as 'draft' | 'published')}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="published">Published</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Tags (comma separated)</Label>
              <Input value={formTags} onChange={(e) => setFormTags(e.target.value)} placeholder="tech, tutorial, guide" />
            </div>
            <div className="space-y-2">
              <Label>Featured Image URL</Label>
              <Input value={formImage} onChange={(e) => setFormImage(e.target.value)} placeholder="https://..." />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Meta Title</Label>
                <Input value={formMetaTitle} onChange={(e) => setFormMetaTitle(e.target.value)} placeholder="SEO title" />
              </div>
              <div className="space-y-2">
                <Label>Meta Description</Label>
                <Input value={formMetaDesc} onChange={(e) => setFormMetaDesc(e.target.value)} placeholder="SEO description" />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleSave} className="bg-emerald-600 hover:bg-emerald-700">{editingPost ? 'Update' : 'Create'}</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Preview Dialog */}
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{previewPost?.title}</DialogTitle>
            <DialogDescription>
              By {previewPost?.authorName} · {previewPost?.categoryName || 'Uncategorized'} · {previewPost?.viewCount} views
            </DialogDescription>
          </DialogHeader>
          {previewPost?.featuredImage && (
            <img src={previewPost.featuredImage} alt={previewPost.title} className="w-full h-48 object-cover rounded-lg" />
          )}
          <div className="prose prose-sm dark:prose-invert max-w-none">
            <p className="whitespace-pre-wrap text-sm">{previewPost?.content}</p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
