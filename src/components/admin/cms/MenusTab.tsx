'use client';

import {
  Plus,
  Trash2,
  Search,
  ChevronUp,
  ChevronDown,
  Menu as MenuIcon,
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
import type { CmsMenu } from './types';

interface MenuItemForm {
  label: string;
  url: string;
  target: string;
  parentId: string | null;
}

export function MenusTab() {
  const [menus, setMenus] = useState<CmsMenu[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [itemDialogOpen, setItemDialogOpen] = useState(false);
  const [selectedMenu, setSelectedMenu] = useState<CmsMenu | null>(null);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState<{ name: string; location: string; isActive: boolean }>({
    name: '',
    location: 'header',
    isActive: true,
  });
  const [itemForm, setItemForm] = useState<MenuItemForm>({
    label: '',
    url: '',
    target: '_self',
    parentId: null,
  });

  useEffect(() => {
    fetchMenus();
  }, []);

  async function fetchMenus() {
    setLoading(true);
    try {
      const res = await fetch('/api/cms/menus');
      if (res.ok) {
        const json = await res.json();
        setMenus(json.data || []);
      }
    } catch (error) {
      console.error('Failed to fetch menus:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveMenu() {
    if (!form.name) {
      toast.error('Menu name is required');
      return;
    }
    try {
      const res = await fetch('/api/cms/menus', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          location: form.location || 'header',
          isActive: form.isActive,
          items: [],
        }),
      });
      if (res.ok) {
        toast.success('Menu created successfully');
        setDialogOpen(false);
        setForm({ name: '', location: 'header', isActive: true });
        fetchMenus();
      } else {
        toast.error('Failed to create menu');
      }
    } catch {
      toast.error('Failed to create menu');
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Are you sure you want to delete this menu?')) return;
    try {
      const res = await fetch(`/api/cms/menus/${id}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success('Menu deleted');
        fetchMenus();
        if (selectedMenu?.id === id) setSelectedMenu(null);
      } else {
        toast.error('Failed to delete menu');
      }
    } catch {
      toast.error('Failed to delete menu');
    }
  }

  async function handleAddItem() {
    if (!selectedMenu || !itemForm.label) {
      toast.error('Item label is required');
      return;
    }
    try {
      const currentItems = selectedMenu.items || [];
      const res = await fetch(`/api/cms/menus/${selectedMenu.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...selectedMenu,
          items: [...currentItems, { ...itemForm, sortOrder: currentItems.length }],
        }),
      });
      if (res.ok) {
        toast.success('Menu item added');
        setItemDialogOpen(false);
        setItemForm({ label: '', url: '', target: '_self', parentId: null });
        fetchMenus();
        // Refresh selected menu
        const updated = await (await fetch('/api/cms/menus')).json();
        const found = (updated.data || []).find((m: CmsMenu) => m.id === selectedMenu.id);
        if (found) setSelectedMenu(found);
      } else {
        toast.error('Failed to add menu item');
      }
    } catch {
      toast.error('Failed to add menu item');
    }
  }

  async function handleRemoveItem(itemId: string) {
    if (!selectedMenu) return;
    try {
      const currentItems = (selectedMenu.items || []).filter((i) => i.id !== itemId);
      const res = await fetch(`/api/cms/menus/${selectedMenu.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...selectedMenu, items: currentItems }),
      });
      if (res.ok) {
        toast.success('Item removed');
        fetchMenus();
        const updated = await (await fetch('/api/cms/menus')).json();
        const found = (updated.data || []).find((m: CmsMenu) => m.id === selectedMenu.id);
        if (found) setSelectedMenu(found);
      }
    } catch {
      toast.error('Failed to remove item');
    }
  }

  async function handleMoveItem(itemId: string, direction: 'up' | 'down') {
    if (!selectedMenu) return;
    const items = [...(selectedMenu.items || [])];
    const index = items.findIndex((i) => i.id === itemId);
    if (index < 0) return;
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= items.length) return;
    [items[index], items[targetIndex]] = [items[targetIndex], items[index]];
    // Update sortOrder
    items.forEach((item, i) => { item.sortOrder = i; });

    try {
      await fetch(`/api/cms/menus/${selectedMenu.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...selectedMenu, items }),
      });
      setSelectedMenu({ ...selectedMenu, items });
      fetchMenus();
    } catch {
      toast.error('Failed to reorder items');
    }
  }

  const filteredMenus = menus.filter(
    (m) => !search || m.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input placeholder="Search menus..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setDialogOpen(true)}>
          <Plus className="mr-2 size-4" /> Add Menu
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Menu List */}
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead>Active</TableHead>
                  <TableHead className="w-[80px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: 3 }).map((_, i) => (
                    <TableRow key={i}>
                      {Array.from({ length: 5 }).map((_, j) => (
                        <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : filteredMenus.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                      <MenuIcon className="mx-auto mb-2 size-8 opacity-20" />
                      No menus found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredMenus.map((menu) => (
                    <TableRow
                      key={menu.id}
                      className={`cursor-pointer ${selectedMenu?.id === menu.id ? 'bg-emerald-50/50 dark:bg-emerald-950/10' : ''}`}
                      onClick={() => setSelectedMenu(menu)}
                    >
                      <TableCell className="font-medium text-sm">{menu.name}</TableCell>
                      <TableCell className="text-sm capitalize">{menu.location}</TableCell>
                      <TableCell className="text-sm">{menu.items?.length || 0} items</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={`text-xs ${getStatusColor(menu.isActive ? 'active' : 'inactive')}`}>
                          {menu.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button variant="ghost" size="icon" className="size-7 text-red-600" onClick={(e) => { e.stopPropagation(); handleDelete(menu.id); }}>
                          <Trash2 className="size-3.5" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Menu Builder */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">
                {selectedMenu ? `Menu Builder: ${selectedMenu.name}` : 'Menu Builder'}
              </CardTitle>
              {selectedMenu && (
                <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setItemDialogOpen(true)}>
                  <Plus className="mr-1 size-3" /> Add Item
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {!selectedMenu ? (
              <div className="text-center py-8 text-muted-foreground text-sm">
                Select a menu from the list to manage its items
              </div>
            ) : (selectedMenu.items || []).length === 0 ? (
              <div className="text-center py-8 text-muted-foreground text-sm border rounded-lg border-dashed">
                No items yet. Click &quot;Add Item&quot; to start building.
              </div>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {(selectedMenu.items || [])
                  .sort((a, b) => a.sortOrder - b.sortOrder)
                  .map((item, i, arr) => (
                    <div key={item.id} className="flex items-center gap-2 p-2 rounded-lg border bg-card hover:bg-muted/50 transition-colors">
                      <div className="flex flex-col gap-0.5">
                        <Button variant="ghost" size="icon" className="size-5" disabled={i === 0} onClick={() => handleMoveItem(item.id, 'up')}>
                          <ChevronUp className="size-3" />
                        </Button>
                        <Button variant="ghost" size="icon" className="size-5" disabled={i === arr.length - 1} onClick={() => handleMoveItem(item.id, 'down')}>
                          <ChevronDown className="size-3" />
                        </Button>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{item.label}</p>
                        <p className="text-xs text-muted-foreground truncate">{item.url}</p>
                      </div>
                      <Badge variant="secondary" className="text-xs">{item.target === '_blank' ? 'New Tab' : 'Same'}</Badge>
                      <Button variant="ghost" size="icon" className="size-6 text-red-600" onClick={() => handleRemoveItem(item.id)}>
                        <Trash2 className="size-3" />
                      </Button>
                    </div>
                  ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Create Menu Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Create Menu</DialogTitle>
            <DialogDescription>Add a new navigation menu</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Menu Name *</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g., Main Navigation" />
            </div>
            <div className="space-y-2">
              <Label>Location</Label>
              <Select value={form.location} onValueChange={(v) => setForm({ ...form, location: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="header">Header</SelectItem>
                  <SelectItem value="footer">Footer</SelectItem>
                  <SelectItem value="sidebar">Sidebar</SelectItem>
                  <SelectItem value="mobile">Mobile</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={form.isActive} onCheckedChange={(c) => setForm({ ...form, isActive: c })} />
              <Label>Active</Label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleSaveMenu}>Create Menu</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Add Menu Item Dialog */}
      <Dialog open={itemDialogOpen} onOpenChange={setItemDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Add Menu Item</DialogTitle>
            <DialogDescription>Add a new item to &quot;{selectedMenu?.name}&quot;</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Label *</Label>
              <Input value={itemForm.label} onChange={(e) => setItemForm({ ...itemForm, label: e.target.value })} placeholder="e.g., About Us" />
            </div>
            <div className="space-y-2">
              <Label>URL *</Label>
              <Input value={itemForm.url} onChange={(e) => setItemForm({ ...itemForm, url: e.target.value })} placeholder="e.g., /about-us" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Target</Label>
                <Select value={itemForm.target} onValueChange={(v) => setItemForm({ ...itemForm, target: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="_self">Same Window</SelectItem>
                    <SelectItem value="_blank">New Window</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Parent Item</Label>
                <Select value={itemForm.parentId || 'none'} onValueChange={(v) => setItemForm({ ...itemForm, parentId: v === 'none' ? null : v })}>
                  <SelectTrigger><SelectValue placeholder="None (top-level)" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None (top-level)</SelectItem>
                    {(selectedMenu?.items || []).map((item) => (
                      <SelectItem key={item.id} value={item.id}>{item.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setItemDialogOpen(false)}>Cancel</Button>
              <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleAddItem}>Add Item</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
