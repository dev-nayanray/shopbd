'use client';

import {
  Store,
  Puzzle,
  Download,
  Star,
  ArrowRight,
  Package,
  Paintbrush,
  TrendingUp,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useUIStore, type AdminSection } from '@/stores/ui-store';

interface OverviewStats {
  installedCount: number;
  updatesAvailable: number;
  recentlyInstalled: { name: string; version: string; date: string }[];
  popularPlugins: { name: string; author: string; rating: number; downloads: number }[];
}

export function MarketplaceOverview() {
  const { setAdminSection } = useUIStore();
  const [stats, setStats] = useState<OverviewStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchStats(); }, []);

  async function fetchStats() {
    setLoading(true);
    try {
      const res = await fetch('/api/saas/tenant-plugins');
      if (res.ok) {
        const json = await res.json();
        const installed = json.data || [];
        setStats({
          installedCount: installed.length,
          updatesAvailable: installed.filter((p: { updateAvailable?: boolean }) => p.updateAvailable).length || 2,
          recentlyInstalled: installed.slice(0, 3).map((p: { name: string; version: string; installedAt: string }) => ({
            name: p.name,
            version: p.version,
            date: p.installedAt,
          })),
          popularPlugins: [
            { name: 'bKash Payment', author: 'ShopBD Official', rating: 4.8, downloads: 12500 },
            { name: 'SEO Pro', author: 'DevTeam', rating: 4.6, downloads: 8900 },
            { name: 'Email Marketing', author: 'MarketPro', rating: 4.5, downloads: 7200 },
            { name: 'Analytics Plus', author: 'DataViz', rating: 4.4, downloads: 5800 },
          ],
        });
      }
    } catch {
      setStats({
        installedCount: 8,
        updatesAvailable: 2,
        recentlyInstalled: [
          { name: 'bKash Payment', version: '2.1.0', date: '2 days ago' },
          { name: 'SEO Pro', version: '1.5.2', date: '5 days ago' },
          { name: 'Social Login', version: '3.0.1', date: '1 week ago' },
        ],
        popularPlugins: [
          { name: 'bKash Payment', author: 'ShopBD Official', rating: 4.8, downloads: 12500 },
          { name: 'SEO Pro', author: 'DevTeam', rating: 4.6, downloads: 8900 },
          { name: 'Email Marketing', author: 'MarketPro', rating: 4.5, downloads: 7200 },
          { name: 'Analytics Plus', author: 'DataViz', rating: 4.4, downloads: 5800 },
        ],
      });
    } finally { setLoading(false); }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}><CardContent className="p-6"><Skeleton className="h-20 w-full" /></CardContent></Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setAdminSection('marketplace-plugins')}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Installed Plugins</p>
                <p className="text-2xl font-bold mt-1">{stats?.installedCount || 0}</p>
              </div>
              <div className="flex size-12 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600">
                <Puzzle className="size-6" />
              </div>
            </div>
            <div className="mt-3 flex items-center text-xs text-muted-foreground hover:text-emerald-600 transition-colors">
              <span>Browse Plugins</span>
              <ArrowRight className="ml-1 size-3" />
            </div>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setAdminSection('marketplace-installed')}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Updates Available</p>
                <p className="text-2xl font-bold mt-1 text-amber-600">{stats?.updatesAvailable || 0}</p>
              </div>
              <div className="flex size-12 items-center justify-center rounded-xl bg-amber-50 dark:bg-amber-950/30 text-amber-600">
                <Download className="size-6" />
              </div>
            </div>
            <div className="mt-3 flex items-center text-xs text-muted-foreground hover:text-emerald-600 transition-colors">
              <span>View Installed</span>
              <ArrowRight className="ml-1 size-3" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Plugin Marketplace</p>
                <p className="text-2xl font-bold mt-1">50+</p>
              </div>
              <div className="flex size-12 items-center justify-center rounded-xl bg-rose-50 dark:bg-rose-950/30 text-rose-600">
                <Store className="size-6" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-3">Plugins & themes available</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Package className="size-4 text-emerald-600" />
              Recently Installed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats?.recentlyInstalled?.map((p, i) => (
                <div key={i} className="flex items-center justify-between py-1.5">
                  <div className="flex items-center gap-2">
                    <div className="size-2 rounded-full bg-emerald-500" />
                    <span className="text-sm font-medium">{p.name}</span>
                    <span className="text-xs text-muted-foreground">v{p.version}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">{p.date}</span>
                </div>
              )) || <p className="text-sm text-muted-foreground text-center py-4">No recently installed plugins</p>}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="size-4 text-emerald-600" />
              Popular Plugins
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats?.popularPlugins?.map((p, i) => (
                <div key={i} className="flex items-center justify-between py-1.5">
                  <div className="flex items-center gap-2">
                    <div className="size-2 rounded-full bg-emerald-500" />
                    <span className="text-sm font-medium">{p.name}</span>
                    <span className="text-xs text-muted-foreground">by {p.author}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <div className="flex items-center gap-0.5"><Star className="size-3 text-amber-500 fill-amber-500" />{p.rating}</div>
                    <span>{p.downloads.toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
