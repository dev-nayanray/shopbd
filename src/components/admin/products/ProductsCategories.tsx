'use client';

import {
  Plus, Pencil, Trash2, MoreHorizontal, FolderTree, ChevronRight, ChevronDown,
} from 'lucide-react';
import React, { useEffect, useState, useCallback } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { getStatusColor } from '@/lib/utils-ecommerce';
import type { CategoryItem } from './types';

interface CategoryForm {
  name: string;
  slug: string;
  parentId: string;
  description: string;
  image: string;
  isActive: boolean;
}

const emptyForm: CategoryForm = { name: '', slug: '', parentId: '', description: '', image: '', isActive: true };

export function ProductsCategories() {
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<CategoryForm>(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<CategoryItem | null>(null);
  const [reassignTo, setReassignTo] = useState('');
  const [treeView, setTreeView] = useState(false);

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/categories');
      if (res.ok) {
        const data = await res.json();
        setCategories(Array.isArray(data) ? data : data.categories || []);
      }
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchCategories(); }, [fetchCategories]);

  const generateSlug = (name: string) =>
    name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  const openAdd = () => {
    setEditId(null);
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const openEdit = (cat: CategoryItem) => {
    setEditId(cat.id);
    setForm({
      name: cat.name,
      slug: cat.slug,
      parentId: cat.parentId || '',
      description: cat.description || '',
      image: cat.image || '',
      isActive: cat.isActive,
    });
    setDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!form.name.trim()) return;
    setSubmitting(true);
    try {
      const url = editId ? `/api/admin/categories/${editId}` : '/api/admin/categories';
      const method = editId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          slug: form.slug || generateSlug(form.name),
          parentId: form.parentId || null,
          description: form.description || null,
          image: form.image || null,
          isActive: form.isActive,
        }),
      });
      if (res.ok) {
        setDialogOpen(false);
        fetchCategories();
      }
    } catch (e) { console.error(e); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/admin/categories/${deleteTarget.id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reassignTo: reassignTo || null }),
      });
      if (res.ok) {
        setDeleteTarget(null);
        setReassignTo('');
        fetchCategories();
      }
    } catch (e) { console.error(e); }
    finally { setSubmitting(false); }
  };

  const topLevel = categories.filter(c => !c.parentId);
  const getChildren = (parentId: string) => categories.filter(c => c.parentId === parentId);

  const CategoryTreeItem = ({ cat, depth = 0 }: { cat: CategoryItem; depth?: number }) => {
    const children = getChildren(cat.id);
    const [expanded, setExpanded] = useState(depth < 1);
    return (
      <div>
        <div
          className="flex items-center gap-2 py-2 px-3 hover:bg-muted/50 rounded cursor-pointer"
          style={{ paddingLeft: `${depth * 24 + 12}px` }}
        >
          {children.length > 0 ? (
            <button onClick={() => setExpanded(!expanded)} className="shrink-0">
              {expanded ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
            </button>
          ) : <span className="w-4" />}
          <Avatar className="size-8 rounded">
            <AvatarImage src={cat.image || undefined} />
            <AvatarFallback className="rounded text-xs"><FolderTree className="size-3" /></AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{cat.name}</p>
            <p className="text-xs text-muted-foreground">{cat.slug}</p>
          </div>
          <Badge variant="secondary" className="text-xs">{cat.productCount} products</Badge>
          <Badge variant="secondary" className={`text-xs ${getStatusColor(cat.isActive ? 'active' : 'inactive')}`}>
            {cat.isActive ? 'Active' : 'Inactive'}
          </Badge>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="size-7">
                <MoreHorizontal className="size-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem className="cursor-pointer" onClick={() => openEdit(cat)}>
                <Pencil className="mr-2 size-3" /> Edit
              </DropdownMenuItem>
              <DropdownMenuItem className="cursor-pointer text-red-600" onClick={() => setDeleteTarget(cat)}>
                <Trash2 className="mr-2 size-3" /> Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        {expanded && children.map(child => (
          <CategoryTreeItem key={child.id} cat={child} depth={depth + 1} />
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button variant={treeView ? 'default' : 'outline'} size="sm" onClick={() => setTreeView(true)} className={treeView ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : ''}>
            <FolderTree className="mr-1 size-3" /> Tree View
          </Button>
          <Button variant={!treeView ? 'default' : 'outline'} size="sm" onClick={() => setTreeView(false)} className={!treeView ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : ''}>
            Table View
          </Button>
        </div>
        <Button className="bg-emerald-600 hover:bg-emerald-700 text-white" onClick={openAdd}>
          <Plus className="mr-2 size-4" /> Add Category
        </Button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 p-3">
              <Skeleton className="size-8 rounded" />
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-4 w-20 ml-auto" />
            </div>
          ))}
        </div>
      ) : categories.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-muted">
              <FolderTree className="size-8 text-muted-foreground" />
            </div>
            <h3 className="mb-1 text-lg font-semibold">No categories yet</h3>
            <p className="text-sm text-muted-foreground mb-4">Create your first category to organize products</p>
            <Button className="bg-emerald-600 hover:bg-emerald-700 text-white" onClick={openAdd}>
              <Plus className="mr-2 size-4" /> Add Category
            </Button>
          </CardContent>
        </Card>
      ) : treeView ? (
        <Card>
          <CardContent className="p-2">
            {topLevel.map(cat => <CategoryTreeItem key={cat.id} cat={cat} />)}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[50px]">Image</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead className="hidden sm:table-cell">Slug</TableHead>
                    <TableHead className="hidden md:table-cell">Parent</TableHead>
                    <TableHead>Products</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-[50px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {categories.map(cat => (
                    <TableRow key={cat.id}>
                      <TableCell>
                        <Avatar className="size-10 rounded">
                          <AvatarImage src={cat.image || undefined} />
                          <AvatarFallback className="rounded"><FolderTree className="size-4 text-muted-foreground" /></AvatarFallback>
                        </Avatar>
                      </TableCell>
                      <TableCell>
                        <p className="font-medium text-sm">{cat.name}</p>
                        <p className="text-xs text-muted-foreground sm:hidden">{cat.slug}</p>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell text-sm text-muted-foreground">{cat.slug}</TableCell>
                      <TableCell className="hidden md:table-cell">
                        {cat.parent ? <Badge variant="outline" className="text-xs">{cat.parent.name}</Badge> : <span className="text-xs text-muted-foreground">—</span>}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="text-xs">{cat.productCount}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={`text-xs ${getStatusColor(cat.isActive ? 'active' : 'inactive')}`}>
                          {cat.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="size-8"><MoreHorizontal className="size-4" /></Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem className="cursor-pointer" onClick={() => openEdit(cat)}>
                              <Pencil className="mr-2 size-4" /> Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem className="cursor-pointer text-red-600" onClick={() => setDeleteTarget(cat)}>
                              <Trash2 className="mr-2 size-4" /> Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editId ? 'Edit Category' : 'Add Category'}</DialogTitle>
            <DialogDescription>{editId ? 'Update category details.' : 'Create a new product category.'}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Category Name *</Label>
                <Input value={form.name} onChange={e => { setForm({ ...form, name: e.target.value, slug: form.slug || generateSlug(e.target.value) }); }} placeholder="Category name" />
              </div>
              <div className="space-y-2">
                <Label>Slug</Label>
                <Input value={form.slug} onChange={e => setForm({ ...form, slug: e.target.value })} placeholder="auto-generated" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Parent Category</Label>
              <Select value={form.parentId} onValueChange={v => setForm({ ...form, parentId: v })}>
                <SelectTrigger><SelectValue placeholder="None (top-level)" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None (top-level)</SelectItem>
                  {categories.filter(c => c.id !== editId).map(c => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Category description" rows={2} />
            </div>
            <div className="space-y-2">
              <Label>Image URL</Label>
              <Input value={form.image} onChange={e => setForm({ ...form, image: e.target.value })} placeholder="https://..." />
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.isActive} onChange={e => setForm({ ...form, isActive: e.target.checked })} className="rounded border-gray-300" />
              <span className="text-sm">Active</span>
            </label>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button className="bg-emerald-600 hover:bg-emerald-700 text-white" onClick={handleSubmit} disabled={submitting || !form.name.trim()}>
              {submitting ? 'Saving...' : editId ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog with Reassignment */}
      <Dialog open={!!deleteTarget} onOpenChange={() => { setDeleteTarget(null); setReassignTo(''); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Category</DialogTitle>
            <DialogDescription>
              Delete &ldquo;{deleteTarget?.name}&rdquo;? Products in this category can be reassigned.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-2">
              <Label>Reassign products to</Label>
              <Select value={reassignTo} onValueChange={setReassignTo}>
                <SelectTrigger><SelectValue placeholder="Don't reassign (products become uncategorized)" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Don&apos;t reassign</SelectItem>
                  {categories.filter(c => c.id !== deleteTarget?.id).map(c => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setDeleteTarget(null); setReassignTo(''); }}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={submitting}>
              {submitting ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
