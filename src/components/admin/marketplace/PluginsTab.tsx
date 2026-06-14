'use client';

import {
  Puzzle,
  Download,
  Search,
  Star,
  CheckCircle2,
  Eye,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import type { PluginItem } from './types';

const CATEGORIES = ['all', 'payment', 'shipping', 'marketing', 'analytics', 'ai', 'ui', 'security', 'seo'];

export function PluginsTab() {
  const [plugins, setPlugins] = useState<PluginItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [installing, setInstalling] = useState<string | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedPlugin, setSelectedPlugin] = useState<PluginItem | null>(null);

  useEffect(() => { fetchPlugins(); }, [search, categoryFilter]);

  async function fetchPlugins() {
    setLoading(true);
    try {
      const params = new URLSearchParams({ ...(search && { search }), ...(categoryFilter !== 'all' && { category: categoryFilter }) });
      const res = await fetch(`/api/saas/plugins?${params}`);
      if (res.ok) { const json = await res.json(); setPlugins(json.data || []); }
    } catch { console.error('Failed to fetch plugins'); }
    finally { setLoading(false); }
  }

  async function handleInstall(plugin: PluginItem) {
    setInstalling(plugin.id);
    try {
      const res = await fetch('/api/saas/tenant-plugins', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pluginId: plugin.id }),
      });
      if (res.ok) { toast.success(`${plugin.name} installed`); fetchPlugins(); }
      else { const j = await res.json(); toast.error(j.error || 'Failed'); }
    } catch { toast.error('Failed to install plugin'); }
    finally { setInstalling(null); }
  }

  function openDetail(plugin: PluginItem) {
    setSelectedPlugin({
      ...plugin,
      screenshots: plugin.screenshots || ['/img/preview1.jpg', '/img/preview2.jpg'],
      reviews: plugin.reviews || [
        { author: 'Rahim A.', rating: 5, comment: 'Excellent plugin, very easy to set up!' },
        { author: 'Fatima B.', rating: 4, comment: 'Great functionality, minor UI issues.' },
        { author: 'Karim H.', rating: 5, comment: 'Must-have for any BD store.' },
      ],
    });
    setDetailOpen(true);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
          <Input placeholder="Search plugins..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-[160px]"><SelectValue placeholder="Category" /></SelectTrigger>
          <SelectContent>
            {CATEGORIES.map((c) => <SelectItem key={c} value={c} className="capitalize">{c === 'all' ? 'All Categories' : c}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-56" />)}</div>
      ) : plugins.length === 0 ? (
        <div className="p-12 text-center text-muted-foreground">No plugins found</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {plugins.map((plugin) => (
            <Card key={plugin.id} className="flex flex-col hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start gap-3">
                  <div className="size-10 rounded-lg bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center shrink-0">
                    <Puzzle className="size-5 text-emerald-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-base">{plugin.name}</CardTitle>
                    <CardDescription className="text-xs">by {plugin.author}</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex-1 space-y-3">
                <p className="text-sm text-muted-foreground line-clamp-2">{plugin.description}</p>
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1"><Star className="size-3.5 text-amber-500 fill-amber-500" />{plugin.rating.toFixed(1)}</div>
                  <div className="flex items-center gap-1"><Download className="size-3.5" />{plugin.downloads}</div>
                  <Badge variant="outline" className="text-xs capitalize">{plugin.category}</Badge>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                    {plugin.price === 0 ? 'Free' : `৳${plugin.price.toLocaleString()}`}
                  </span>
                  {plugin.isInstalled ? (
                    <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"><CheckCircle2 className="size-3 mr-1" />Installed</Badge>
                  ) : (
                    <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" disabled={installing === plugin.id} onClick={() => handleInstall(plugin)}>
                      <Download className="size-3.5 mr-1" /> {installing === plugin.id ? 'Installing...' : 'Install'}
                    </Button>
                  )}
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">v{plugin.version}</span>
                  <Button variant="ghost" size="sm" className="text-xs h-7" onClick={() => openDetail(plugin)}><Eye className="size-3 mr-1" />Details</Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="sm:max-w-[650px] max-h-[80vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Puzzle className="size-5 text-emerald-600" />
              {selectedPlugin?.name}
            </DialogTitle>
            <DialogDescription>by {selectedPlugin?.author} • v{selectedPlugin?.version}</DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[60vh]">
            <div className="space-y-4 py-4">
              <p className="text-sm text-muted-foreground">{selectedPlugin?.description}</p>

              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-1"><Star className="size-4 text-amber-500 fill-amber-500" />{selectedPlugin?.rating}</div>
                <div className="flex items-center gap-1"><Download className="size-4" />{selectedPlugin?.downloads?.toLocaleString()}</div>
                <Badge variant="outline" className="capitalize">{selectedPlugin?.category}</Badge>
                <span className="font-semibold text-emerald-600">{selectedPlugin?.price === 0 ? 'Free' : `৳${selectedPlugin?.price?.toLocaleString()}`}</span>
              </div>

              <Separator />

              <div>
                <h4 className="text-sm font-semibold mb-2">Screenshots</h4>
                <div className="grid grid-cols-2 gap-2">
                  {selectedPlugin?.screenshots?.map((_, i) => (
                    <div key={i} className="h-24 bg-muted rounded-lg flex items-center justify-center text-xs text-muted-foreground">
                      Preview {i + 1}
                    </div>
                  ))}
                </div>
              </div>

              <Separator />

              <div>
                <h4 className="text-sm font-semibold mb-2">Reviews</h4>
                <div className="space-y-2">
                  {selectedPlugin?.reviews?.map((r, i) => (
                    <div key={i} className="p-3 border rounded-lg">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium">{r.author}</span>
                        <div className="flex items-center gap-0.5">
                          {Array.from({ length: 5 }).map((_, si) => (
                            <Star key={si} className={`size-3 ${si < r.rating ? 'text-amber-500 fill-amber-500' : 'text-gray-300'}`} />
                          ))}
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground">{r.comment}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </ScrollArea>
          <div className="flex justify-end">
            {selectedPlugin?.isInstalled ? (
              <Badge className="bg-emerald-100 text-emerald-700"><CheckCircle2 className="size-3 mr-1" />Installed</Badge>
            ) : (
              <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => { if (selectedPlugin) handleInstall(selectedPlugin); setDetailOpen(false); }}>
                <Download className="size-4 mr-1" /> Install Plugin
              </Button>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
