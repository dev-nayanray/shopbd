'use client';

import React, { useEffect, useState } from 'react';
import {
  FileText,
  Image as ImageIcon,
  Sliders,
  Menu as MenuIcon,
  LayoutGrid,
  Plus,
  Edit,
  Trash2,
  Eye,
  Globe,
  Search,
  ExternalLink,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDate, getStatusColor } from '@/lib/utils-ecommerce';
import { toast } from 'sonner';

type CmsTab = 'pages' | 'banners' | 'sliders' | 'menus' | 'blocks';

export function AdminCms() {
  const [activeTab, setActiveTab] = useState<CmsTab>('pages');
  const [pages, setPages] = useState<any[]>([]);
  const [banners, setBanners] = useState<any[]>([]);
  const [sliders, setSliders] = useState<any[]>([]);
  const [menus, setMenus] = useState<any[]>([]);
  const [blocks, setBlocks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<Record<string, any>>({});

  useEffect(() => {
    fetchTabData(activeTab);
  }, [activeTab]);

  async function fetchTabData(tab: CmsTab) {
    setLoading(true);
    try {
      const endpoints: Record<CmsTab, string> = {
        pages: '/api/cms/pages',
        banners: '/api/cms/banners',
        sliders: '/api/cms/sliders',
        menus: '/api/cms/menus',
        blocks: '/api/cms/blocks',
      };
      const res = await fetch(endpoints[tab]);
      if (res.ok) {
        const json = await res.json();
        const data = json.data || json.pages || json.banners || json.sliders || json.menus || json.blocks || [];
        switch (tab) {
          case 'pages': setPages(data); break;
          case 'banners': setBanners(data); break;
          case 'sliders': setSliders(data); break;
          case 'menus': setMenus(data); break;
          case 'blocks': setBlocks(data); break;
        }
      }
    } catch (error) {
      console.error('Failed to fetch CMS data:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(tab: CmsTab, id: string) {
    if (!confirm('Are you sure you want to delete this item?')) return;
    try {
      const endpoints: Record<CmsTab, string> = {
        pages: `/api/cms/pages/${id}`,
        banners: `/api/cms/banners/${id}`,
        sliders: `/api/cms/sliders/${id}`,
        menus: `/api/cms/menus/${id}`,
        blocks: `/api/cms/blocks/${id}`,
      };
      const res = await fetch(endpoints[tab], { method: 'DELETE' });
      if (res.ok) {
        toast.success('Item deleted successfully');
        fetchTabData(tab);
      } else {
        toast.error('Failed to delete item');
      }
    } catch {
      toast.error('Failed to delete item');
    }
  }

  function openCreateDialog() {
    setForm({});
    setDialogOpen(true);
  }

  async function handleSavePage() {
    if (!form.title || !form.slug || !form.content) {
      toast.error('Title, slug, and content are required');
      return;
    }
    try {
      const res = await fetch('/api/cms/pages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: form.title,
          slug: form.slug,
          content: form.content,
          template: form.template || 'default',
          metaTitle: form.metaTitle || null,
          metaDescription: form.metaDescription || null,
          isActive: form.isActive !== false,
          showInMenu: form.showInMenu || false,
        }),
      });
      if (res.ok) {
        toast.success('Page created successfully');
        setDialogOpen(false);
        fetchTabData('pages');
      } else {
        toast.error('Failed to create page');
      }
    } catch {
      toast.error('Failed to create page');
    }
  }

  async function handleSaveBanner() {
    if (!form.title || !form.image) {
      toast.error('Title and image URL are required');
      return;
    }
    try {
      const res = await fetch('/api/cms/banners', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: form.title,
          image: form.image,
          link: form.link || null,
          position: form.position || 'home_top',
          isActive: form.isActive !== false,
        }),
      });
      if (res.ok) {
        toast.success('Banner created successfully');
        setDialogOpen(false);
        fetchTabData('banners');
      } else {
        toast.error('Failed to create banner');
      }
    } catch {
      toast.error('Failed to create banner');
    }
  }

  async function handleSaveBlock() {
    if (!form.name || !form.identifier || !form.content) {
      toast.error('Name, identifier, and content are required');
      return;
    }
    try {
      const res = await fetch('/api/cms/blocks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          identifier: form.identifier,
          content: form.content,
          type: form.type || 'html',
          isActive: form.isActive !== false,
        }),
      });
      if (res.ok) {
        toast.success('Block created successfully');
        setDialogOpen(false);
        fetchTabData('blocks');
      } else {
        toast.error('Failed to create block');
      }
    } catch {
      toast.error('Failed to create block');
    }
  }

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">CMS</h1>
          <p className="text-muted-foreground">Manage pages, banners, sliders, menus, and blocks</p>
        </div>
        <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={openCreateDialog}>
          <Plus className="mr-2 size-4" />
          Create New
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as CmsTab)}>
        <TabsList>
          <TabsTrigger value="pages" className="gap-1.5"><FileText className="size-3.5" /> Pages</TabsTrigger>
          <TabsTrigger value="banners" className="gap-1.5"><ImageIcon className="size-3.5" /> Banners</TabsTrigger>
          <TabsTrigger value="sliders" className="gap-1.5"><Sliders className="size-3.5" /> Sliders</TabsTrigger>
          <TabsTrigger value="menus" className="gap-1.5"><MenuIcon className="size-3.5" /> Menus</TabsTrigger>
          <TabsTrigger value="blocks" className="gap-1.5"><LayoutGrid className="size-3.5" /> Blocks</TabsTrigger>
        </TabsList>

        {/* Pages Tab */}
        <TabsContent value="pages" className="mt-4">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Slug</TableHead>
                    <TableHead>Template</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>In Menu</TableHead>
                    <TableHead>Updated</TableHead>
                    <TableHead className="w-[80px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    Array.from({ length: 3 }).map((_, i) => (
                      <TableRow key={i}>
                        {Array.from({ length: 7 }).map((_, j) => (
                          <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>
                        ))}
                      </TableRow>
                    ))
                  ) : pages.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No pages yet</TableCell>
                    </TableRow>
                  ) : (
                    pages.map((page) => (
                      <TableRow key={page.id}>
                        <TableCell className="font-medium text-sm">{page.title}</TableCell>
                        <TableCell className="text-sm font-mono text-muted-foreground">/{page.slug}</TableCell>
                        <TableCell className="text-sm capitalize">{page.template || 'default'}</TableCell>
                        <TableCell>
                          <Badge variant="secondary" className={`text-xs ${getStatusColor(page.isActive ? 'active' : 'inactive')}`}>
                            {page.isActive ? 'Active' : 'Inactive'}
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
                            <Button variant="ghost" size="icon" className="size-7">
                              <Eye className="size-3.5" />
                            </Button>
                            <Button variant="ghost" size="icon" className="size-7 text-red-600" onClick={() => handleDelete('pages', page.id)}>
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
        </TabsContent>

        {/* Banners Tab */}
        <TabsContent value="banners" className="mt-4">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Position</TableHead>
                    <TableHead>Target</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Sort Order</TableHead>
                    <TableHead className="w-[80px]">Actions</TableHead>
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
                  ) : banners.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No banners yet</TableCell>
                    </TableRow>
                  ) : (
                    banners.map((banner) => (
                      <TableRow key={banner.id}>
                        <TableCell className="font-medium text-sm">{banner.title}</TableCell>
                        <TableCell className="text-sm capitalize">{banner.position}</TableCell>
                        <TableCell className="text-sm capitalize">{banner.target || '_self'}</TableCell>
                        <TableCell>
                          <Badge variant="secondary" className={`text-xs ${getStatusColor(banner.isActive ? 'active' : 'inactive')}`}>
                            {banner.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm">{banner.sortOrder}</TableCell>
                        <TableCell>
                          <Button variant="ghost" size="icon" className="size-7 text-red-600" onClick={() => handleDelete('banners', banner.id)}>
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
        </TabsContent>

        {/* Sliders Tab */}
        <TabsContent value="sliders" className="mt-4">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Position</TableHead>
                    <TableHead>Items</TableHead>
                    <TableHead>Auto Play</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-[80px]">Actions</TableHead>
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
                  ) : sliders.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No sliders yet</TableCell>
                    </TableRow>
                  ) : (
                    sliders.map((slider) => (
                      <TableRow key={slider.id}>
                        <TableCell className="font-medium text-sm">{slider.name}</TableCell>
                        <TableCell className="text-sm capitalize">{slider.position}</TableCell>
                        <TableCell className="text-sm">{slider.items?.length || 0} items</TableCell>
                        <TableCell>
                          {slider.autoPlay ? (
                            <Badge variant="secondary" className="text-xs bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400">Yes</Badge>
                          ) : (
                            <span className="text-sm text-muted-foreground">No</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className={`text-xs ${getStatusColor(slider.isActive ? 'active' : 'inactive')}`}>
                            {slider.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Button variant="ghost" size="icon" className="size-7 text-red-600" onClick={() => handleDelete('sliders', slider.id)}>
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
        </TabsContent>

        {/* Menus Tab */}
        <TabsContent value="menus" className="mt-4">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Items</TableHead>
                    <TableHead>Status</TableHead>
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
                  ) : menus.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No menus yet</TableCell>
                    </TableRow>
                  ) : (
                    menus.map((menu) => (
                      <TableRow key={menu.id}>
                        <TableCell className="font-medium text-sm">{menu.name}</TableCell>
                        <TableCell className="text-sm capitalize">{menu.location}</TableCell>
                        <TableCell className="text-sm">{menu.items?.length || 0} items</TableCell>
                        <TableCell>
                          <Badge variant="secondary" className={`text-xs ${getStatusColor(menu.isActive ? 'active' : 'inactive')}`}>
                            {menu.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Button variant="ghost" size="icon" className="size-7 text-red-600" onClick={() => handleDelete('menus', menu.id)}>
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
        </TabsContent>

        {/* Blocks Tab */}
        <TabsContent value="blocks" className="mt-4">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Identifier</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead className="w-[80px]">Actions</TableHead>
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
                  ) : blocks.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No blocks yet</TableCell>
                    </TableRow>
                  ) : (
                    blocks.map((block) => (
                      <TableRow key={block.id}>
                        <TableCell className="font-medium text-sm">{block.name}</TableCell>
                        <TableCell className="text-sm font-mono text-muted-foreground">{block.identifier}</TableCell>
                        <TableCell className="text-sm capitalize">{block.type}</TableCell>
                        <TableCell>
                          <Badge variant="secondary" className={`text-xs ${getStatusColor(block.isActive ? 'active' : 'inactive')}`}>
                            {block.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">{formatDate(block.createdAt)}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Button variant="ghost" size="icon" className="size-7">
                              <Eye className="size-3.5" />
                            </Button>
                            <Button variant="ghost" size="icon" className="size-7 text-red-600" onClick={() => handleDelete('blocks', block.id)}>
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
        </TabsContent>
      </Tabs>

      {/* Create Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create {activeTab.slice(0, -1).charAt(0).toUpperCase() + activeTab.slice(0, -1).slice(1)}</DialogTitle>
            <DialogDescription>Add a new {activeTab.slice(0, -1)} to your store</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {activeTab === 'pages' && (
              <>
                <div className="space-y-2">
                  <Label>Title *</Label>
                  <Input value={form.title || ''} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Page title" />
                </div>
                <div className="space-y-2">
                  <Label>Slug *</Label>
                  <Input value={form.slug || ''} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="page-slug" />
                </div>
                <div className="space-y-2">
                  <Label>Content *</Label>
                  <Textarea value={form.content || ''} onChange={(e) => setForm({ ...form, content: e.target.value })} placeholder="Page content (HTML)" rows={6} />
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
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Switch checked={form.isActive !== false} onCheckedChange={(c) => setForm({ ...form, isActive: c })} />
                    <Label>Active</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch checked={form.showInMenu || false} onCheckedChange={(c) => setForm({ ...form, showInMenu: c })} />
                    <Label>Show in Menu</Label>
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
                  <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleSavePage}>Create Page</Button>
                </div>
              </>
            )}
            {activeTab === 'banners' && (
              <>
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
                <div className="space-y-2">
                  <Label>Position</Label>
                  <Select value={form.position || 'home_top'} onValueChange={(v) => setForm({ ...form, position: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="home_top">Home Top</SelectItem>
                      <SelectItem value="home_bottom">Home Bottom</SelectItem>
                      <SelectItem value="sidebar">Sidebar</SelectItem>
                      <SelectItem value="category_top">Category Top</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center gap-2">
                  <Switch checked={form.isActive !== false} onCheckedChange={(c) => setForm({ ...form, isActive: c })} />
                  <Label>Active</Label>
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
                  <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleSaveBanner}>Create Banner</Button>
                </div>
              </>
            )}
            {activeTab === 'blocks' && (
              <>
                <div className="space-y-2">
                  <Label>Name *</Label>
                  <Input value={form.name || ''} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Block name" />
                </div>
                <div className="space-y-2">
                  <Label>Identifier *</Label>
                  <Input value={form.identifier || ''} onChange={(e) => setForm({ ...form, identifier: e.target.value })} placeholder="block-identifier" />
                </div>
                <div className="space-y-2">
                  <Label>Type</Label>
                  <Select value={form.type || 'html'} onValueChange={(v) => setForm({ ...form, type: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="html">HTML</SelectItem>
                      <SelectItem value="text">Text</SelectItem>
                      <SelectItem value="markdown">Markdown</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Content *</Label>
                  <Textarea value={form.content || ''} onChange={(e) => setForm({ ...form, content: e.target.value })} placeholder="Block content" rows={6} />
                </div>
                <div className="flex items-center gap-2">
                  <Switch checked={form.isActive !== false} onCheckedChange={(c) => setForm({ ...form, isActive: c })} />
                  <Label>Active</Label>
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
                  <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleSaveBlock}>Create Block</Button>
                </div>
              </>
            )}
            {(activeTab === 'sliders' || activeTab === 'menus') && (
              <div className="text-center py-8 text-muted-foreground">
                <p className="text-sm">Complex {activeTab} creation is available through the API.</p>
                <p className="text-xs mt-1">Use the API endpoint: /api/cms/{activeTab}</p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
