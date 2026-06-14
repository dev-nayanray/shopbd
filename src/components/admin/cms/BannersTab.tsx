'use client';

import {
  Pencil,
  Plus,
  Trash2,
  Image as ImageIcon,
  Search,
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
import { getStatusColor } from '@/lib/utils-ecommerce';
import type { CmsBanner } from './types';

export function BannersTab() {
  const [banners, setBanners] = useState<CmsBanner[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Partial<CmsBanner>>({
    isActive: true,
    position: 'home_top',
    target: '_self',
    sortOrder: 0,
  });

  useEffect(() => {
    fetchBanners();
  }, []);

  async function fetchBanners() {
    setLoading(true);
    try {
      const res = await fetch('/api/cms/banners');
      if (res.ok) {
        const json = await res.json();
        setBanners(json.data || []);
      }
    } catch (error) {
      console.error('Failed to fetch banners:', error);
    } finally {
      setLoading(false);
    }
  }

  function openCreate() {
    setEditingId(null);
    setForm({
      isActive: true,
      position: 'home_top',
      target: '_self',
      sortOrder: 0,
      title: '',
      image: '',
      link: '',
      startDate: '',
      endDate: '',
    });
    setDialogOpen(true);
  }

  function openEdit(banner: CmsBanner) {
    setEditingId(banner.id);
    setForm({
      title: banner.title,
      image: banner.image,
      link: banner.link || '',
      position: banner.position,
      target: banner.target,
      isActive: banner.isActive,
      sortOrder: banner.sortOrder,
      startDate: banner.startDate ? banner.startDate.split('T')[0] : '',
      endDate: banner.endDate ? banner.endDate.split('T')[0] : '',
    });
    setDialogOpen(true);
  }

  async function handleSave() {
    if (!form.title || !form.image) {
      toast.error('Title and image URL are required');
      return;
    }
    try {
      const payload = {
        title: form.title,
        image: form.image,
        link: form.link || null,
        position: form.position || 'home_top',
        target: form.target || '_self',
        isActive: form.isActive !== false,
        sortOrder: form.sortOrder || 0,
        startDate: form.startDate || null,
        endDate: form.endDate || null,
      };

      let res: Response;
      if (editingId) {
        res = await fetch(`/api/cms/banners/${editingId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch('/api/cms/banners', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      }

      if (res.ok) {
        toast.success(editingId ? 'Banner updated successfully' : 'Banner created successfully');
        setDialogOpen(false);
        setEditingId(null);
        setForm({ isActive: true, position: 'home_top', target: '_self', sortOrder: 0 });
        fetchBanners();
      } else {
        toast.error(editingId ? 'Failed to update banner' : 'Failed to create banner');
      }
    } catch {
      toast.error(editingId ? 'Failed to update banner' : 'Failed to create banner');
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Are you sure you want to delete this banner?')) return;
    try {
      const res = await fetch(`/api/cms/banners/${id}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success('Banner deleted');
        fetchBanners();
      } else {
        toast.error('Failed to delete banner');
      }
    } catch {
      toast.error('Failed to delete banner');
    }
  }

  const filteredBanners = banners.filter(
    (b) => !search || b.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="Search banners..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={openCreate}>
          <Plus className="mr-2 size-4" /> Add Banner
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Image</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Position</TableHead>
                <TableHead>Link</TableHead>
                <TableHead>Active</TableHead>
                <TableHead>Order</TableHead>
                <TableHead className="w-[100px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <TableRow key={i}>
                    {Array.from({ length: 7 }).map((_, j) => (
                      <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>
                    ))}
                  </TableRow>
                ))
              ) : filteredBanners.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    <ImageIcon className="mx-auto mb-2 size-8 opacity-20" />
                    No banners found
                  </TableCell>
                </TableRow>
              ) : (
                filteredBanners.map((banner) => (
                  <TableRow key={banner.id}>
                    <TableCell>
                      <div className="size-10 rounded border overflow-hidden bg-muted">
                        {banner.image ? (
                          <img src={banner.image} alt={banner.title} className="size-full object-cover" />
                        ) : (
                          <div className="size-full flex items-center justify-center">
                            <ImageIcon className="size-4 text-muted-foreground" />
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="font-medium text-sm">{banner.title}</TableCell>
                    <TableCell className="text-sm capitalize">{banner.position?.replace(/_/g, ' ')}</TableCell>
                    <TableCell className="text-sm text-muted-foreground max-w-[150px] truncate">{banner.link || '—'}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={`text-xs ${getStatusColor(banner.isActive ? 'active' : 'inactive')}`}>
                        {banner.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm">{banner.sortOrder}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="icon" className="size-7" onClick={() => openEdit(banner)}>
                          <Pencil className="size-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="size-7 text-red-600" onClick={() => handleDelete(banner.id)}>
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

      {/* Create/Edit Banner Dialog */}
      <Dialog open={dialogOpen} onOpenChange={(open) => {
        setDialogOpen(open);
        if (!open) setEditingId(null);
      }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Edit Banner' : 'Create Banner'}</DialogTitle>
            <DialogDescription>{editingId ? 'Update banner details' : 'Add a new banner to your store'}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Title *</Label>
              <Input value={form.title || ''} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Banner title" />
            </div>
            <div className="space-y-2">
              <Label>Image URL *</Label>
              <Input value={form.image || ''} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="https://..." />
            </div>
            <div className="space-y-2">
              <Label>Link URL</Label>
              <Input value={form.link || ''} onChange={(e) => setForm({ ...form, link: e.target.value })} placeholder="https://..." />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Position</Label>
                <Select value={form.position || 'home_top'} onValueChange={(v) => setForm({ ...form, position: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="home_top">Home Top</SelectItem>
                    <SelectItem value="home_bottom">Home Bottom</SelectItem>
                    <SelectItem value="sidebar">Sidebar</SelectItem>
                    <SelectItem value="category_top">Category Top</SelectItem>
                    <SelectItem value="product_page">Product Page</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Target</Label>
                <Select value={form.target || '_self'} onValueChange={(v) => setForm({ ...form, target: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="_self">Same Window</SelectItem>
                    <SelectItem value="_blank">New Window</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Start Date</Label>
                <Input type="date" value={form.startDate || ''} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>End Date</Label>
                <Input type="date" value={form.endDate || ''} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
              </div>
            </div>
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <Switch checked={form.isActive !== false} onCheckedChange={(c) => setForm({ ...form, isActive: c })} />
                <Label>Active</Label>
              </div>
              <div className="space-y-2 flex items-center gap-2">
                <Label>Order:</Label>
                <Input type="number" value={form.sortOrder || 0} onChange={(e) => setForm({ ...form, sortOrder: parseInt(e.target.value) || 0 })} className="w-20" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => { setDialogOpen(false); setEditingId(null); }}>Cancel</Button>
              <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleSave}>
                {editingId ? 'Update Banner' : 'Create Banner'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
