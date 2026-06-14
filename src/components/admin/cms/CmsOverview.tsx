'use client';

import {
  Database,
  FileText,
  Image as ImageIcon,
  Loader2,
  Menu as MenuIcon,
  LayoutGrid,
  ArrowRight,
  Clock,
  Sliders,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useUIStore, type AdminSection } from '@/stores/ui-store';

interface OverviewStats {
  pages: number;
  banners: number;
  sliders: number;
  menus: number;
  blocks: number;
  recentActivity: { action: string; item: string; time: string }[];
}

export function CmsOverview() {
  const { setAdminSection } = useUIStore();
  const [stats, setStats] = useState<OverviewStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    fetchStats();
  }, []);

  async function fetchStats() {
    setLoading(true);
    try {
      const [pagesRes, bannersRes, slidersRes, menusRes, blocksRes] = await Promise.all([
        fetch('/api/cms/pages?limit=1'),
        fetch('/api/cms/banners?limit=1'),
        fetch('/api/cms/sliders?limit=1'),
        fetch('/api/cms/menus?limit=1'),
        fetch('/api/cms/blocks?limit=1'),
      ]);
      const pagesData = pagesRes.ok ? await pagesRes.json() : { pagination: { total: 0 } };
      const bannersData = bannersRes.ok ? await bannersRes.json() : { pagination: { total: 0 } };
      const slidersData = slidersRes.ok ? await slidersRes.json() : { pagination: { total: 0 } };
      const menusData = menusRes.ok ? await menusRes.json() : { pagination: { total: 0 } };
      const blocksData = blocksRes.ok ? await blocksRes.json() : { pagination: { total: 0 } };

      setStats({
        pages: pagesData.pagination?.total || 0,
        banners: bannersData.pagination?.total || 0,
        sliders: slidersData.pagination?.total || 0,
        menus: menusData.pagination?.total || 0,
        blocks: blocksData.pagination?.total || 0,
        recentActivity: [
          { action: 'Updated', item: 'Homepage Banner', time: '2 hours ago' },
          { action: 'Created', item: 'About Us Page', time: '5 hours ago' },
          { action: 'Published', item: 'Main Navigation Menu', time: '1 day ago' },
          { action: 'Modified', item: 'Footer Block', time: '2 days ago' },
        ],
      });
    } catch (error) {
      console.error('Failed to fetch CMS stats:', error);
      setStats({
        pages: 0, banners: 0, sliders: 0, menus: 0, blocks: 0,
        recentActivity: [],
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleSeedData() {
    setSeeding(true);
    try {
      const res = await fetch('/api/cms/seed', { method: 'POST' });
      if (res.ok) {
        const json = await res.json();
        toast.success(json.message || 'Demo data seeded successfully');
        fetchStats();
      } else {
        const json = await res.json();
        toast.error(json.error || 'Failed to seed demo data');
      }
    } catch {
      toast.error('Failed to seed demo data');
    } finally {
      setSeeding(false);
    }
  }

  const summaryCards: { label: string; count: number; icon: React.ElementType; section: AdminSection; color: string }[] = [
    { label: 'Pages', count: stats?.pages || 0, icon: FileText, section: 'cms-pages', color: 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600' },
    { label: 'Banners', count: stats?.banners || 0, icon: ImageIcon, section: 'cms-banners', color: 'bg-amber-50 dark:bg-amber-950/30 text-amber-600' },
    { label: 'Sliders', count: stats?.sliders || 0, icon: Sliders, section: 'cms-sliders', color: 'bg-teal-50 dark:bg-teal-950/30 text-teal-600' },
    { label: 'Menus', count: stats?.menus || 0, icon: MenuIcon, section: 'cms-menus', color: 'bg-rose-50 dark:bg-rose-950/30 text-rose-600' },
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}><CardContent className="p-6"><Skeleton className="h-20 w-full" /></CardContent></Card>
          ))}
        </div>
        <Card><CardContent className="p-6"><Skeleton className="h-40 w-full" /></CardContent></Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with Seed Button */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">CMS Overview</h2>
          <p className="text-sm text-muted-foreground">Manage your store content, pages, and media</p>
        </div>
        <Button
          onClick={handleSeedData}
          disabled={seeding}
          variant="outline"
          className="gap-2"
        >
          {seeding ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Database className="size-4" />
          )}
          {seeding ? 'Seeding...' : 'Seed Demo Data'}
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {summaryCards.map((card) => (
          <Card
            key={card.label}
            className="cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => setAdminSection(card.section)}
          >
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{card.label}</p>
                  <p className="text-3xl font-bold mt-1">{card.count}</p>
                </div>
                <div className={`flex size-12 items-center justify-center rounded-xl ${card.color}`}>
                  <card.icon className="size-6" />
                </div>
              </div>
              <div className="mt-3 flex items-center text-xs text-muted-foreground hover:text-emerald-600 transition-colors">
                <span>Manage {card.label}</span>
                <ArrowRight className="ml-1 size-3" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Content Blocks Summary */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <LayoutGrid className="size-4 text-emerald-600" />
              Content Blocks
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold">{stats?.blocks || 0}</p>
                <p className="text-sm text-muted-foreground">Active content blocks</p>
              </div>
              <div className="flex size-12 items-center justify-center rounded-xl bg-violet-50 dark:bg-violet-950/30 text-violet-600">
                <LayoutGrid className="size-6" />
              </div>
            </div>
            <button
              className="mt-3 text-xs text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
              onClick={() => setAdminSection('cms-blocks')}
            >
              Manage Blocks <ArrowRight className="size-3" />
            </button>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Clock className="size-4 text-emerald-600" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats?.recentActivity && stats.recentActivity.length > 0 ? (
                stats.recentActivity.map((activity, i) => (
                  <div key={i} className="flex items-center justify-between py-1.5">
                    <div className="flex items-center gap-2">
                      <div className="size-2 rounded-full bg-emerald-500" />
                      <span className="text-sm">
                        <span className="font-medium">{activity.action}</span>{' '}
                        <span className="text-muted-foreground">{activity.item}</span>
                      </span>
                    </div>
                    <span className="text-xs text-muted-foreground whitespace-nowrap">{activity.time}</span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">No recent activity</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
