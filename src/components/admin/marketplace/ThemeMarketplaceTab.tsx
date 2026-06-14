'use client';

import {
  Paintbrush,
  Download,
  Star,
  Eye,
  CheckCircle2,
  Search,
} from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import type { ThemeItem } from './types';

const MOCK_THEMES: ThemeItem[] = [
  { id: '1', name: 'Modern BD', description: 'Clean and modern theme optimized for Bangladesh market', author: 'ShopBD', preview: null, price: 0, rating: 4.8, downloads: 2500, isInstalled: true, category: 'free' },
  { id: '2', name: 'Fashion Pro', description: 'Elegant theme for fashion and apparel stores', author: 'ThemeCraft', preview: null, price: 2500, rating: 4.6, downloads: 1200, isInstalled: false, category: 'premium' },
  { id: '3', name: 'Electronics Hub', description: 'Feature-rich theme for electronics stores', author: 'DevStudio', preview: null, price: 3500, rating: 4.5, downloads: 890, isInstalled: false, category: 'premium' },
  { id: '4', name: 'Minimal Shop', description: 'Minimal and fast theme for small stores', author: 'ShopBD', preview: null, price: 0, rating: 4.3, downloads: 1800, isInstalled: false, category: 'free' },
  { id: '5', name: 'MegaMart', description: 'Full-featured marketplace theme', author: 'ThemeCraft', preview: null, price: 5000, rating: 4.7, downloads: 650, isInstalled: false, category: 'premium' },
  { id: '6', name: 'Grocery Fresh', description: 'Theme for grocery and organic food stores', author: 'FreshDev', preview: null, price: 2000, rating: 4.4, downloads: 720, isInstalled: false, category: 'premium' },
];

export function ThemeMarketplaceTab() {
  const [themes] = useState<ThemeItem[]>(MOCK_THEMES);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'free' | 'premium'>('all');

  const filtered = themes.filter((t) => {
    const matchSearch = !search || t.name.toLowerCase().includes(search.toLowerCase()) || t.description.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || t.category === filter;
    return matchSearch && matchFilter;
  });

  function handleInstall(theme: ThemeItem) {
    toast.success(`${theme.name} theme installed`);
  }

  function handlePreview(theme: ThemeItem) {
    toast.info(`Previewing ${theme.name}...`);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
          <Input placeholder="Search themes..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <div className="flex gap-1">
          {(['all', 'free', 'premium'] as const).map((f) => (
            <Button key={f} variant={filter === f ? 'default' : 'outline'} size="sm" className={filter === f ? 'bg-emerald-600 hover:bg-emerald-700' : ''} onClick={() => setFilter(f)}>
              {f === 'all' ? 'All' : f.charAt(0).toUpperCase() + f.slice(1)}
            </Button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="p-12 text-center text-muted-foreground">No themes found</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((theme) => (
            <Card key={theme.id} className="flex flex-col hover:shadow-md transition-shadow">
              <div className="h-40 bg-gradient-to-br from-emerald-100 to-emerald-200 dark:from-emerald-950 dark:to-emerald-900 flex items-center justify-center rounded-t-lg">
                <Paintbrush className="size-12 text-emerald-600 opacity-50" />
              </div>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-base">{theme.name}</CardTitle>
                    <CardDescription className="text-xs">by {theme.author}</CardDescription>
                  </div>
                  {theme.isInstalled && <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"><CheckCircle2 className="size-3 mr-1" />Active</Badge>}
                </div>
              </CardHeader>
              <CardContent className="flex-1 space-y-3">
                <p className="text-sm text-muted-foreground line-clamp-2">{theme.description}</p>
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1"><Star className="size-3.5 text-amber-500 fill-amber-500" />{theme.rating}</div>
                  <div className="flex items-center gap-1"><Download className="size-3.5" />{theme.downloads}</div>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                    {theme.price === 0 ? 'Free' : `৳${theme.price.toLocaleString()}`}
                  </span>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="text-xs h-8" onClick={() => handlePreview(theme)}><Eye className="size-3 mr-1" />Preview</Button>
                    {!theme.isInstalled && (
                      <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-xs h-8" onClick={() => handleInstall(theme)}>
                        <Download className="size-3 mr-1" />Install
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
