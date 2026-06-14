'use client';

import { Puzzle } from 'lucide-react';
import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useUIStore } from '@/stores/ui-store';
import { Extensions } from './platform-market/Extensions';
import { Installed } from './platform-market/Installed';
import { Partners } from './platform-market/Partners';
import { PlatformMarketOverview } from './platform-market/PlatformMarketOverview';
import { Reviews } from './platform-market/Reviews';

const SECTION_TAB: Record<string, string> = {
  'platform-marketplace': 'overview',
  'platform-marketplace-extensions': 'extensions',
  'platform-marketplace-installed': 'installed',
  'platform-marketplace-partners': 'partners',
  'platform-marketplace-reviews': 'reviews',
};

export function AdminPlatformMarketplace() {
  const { adminSection, setAdminSection } = useUIStore();
  const activeTab = SECTION_TAB[adminSection] || 'overview';

  const handleTabChange = (val: string) => {
    const reverseMap: Record<string, string> = {
      overview: 'platform-marketplace', extensions: 'platform-marketplace-extensions',
      installed: 'platform-marketplace-installed', partners: 'platform-marketplace-partners',
      reviews: 'platform-marketplace-reviews',
    };
    if (reverseMap[val]) setAdminSection(reverseMap[val] as any);
  };

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-100 dark:bg-emerald-950/30">
          <Puzzle className="size-5 text-emerald-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Platform Marketplace</h1>
          <p className="text-sm text-muted-foreground">Extensions, partners & reviews management</p>
        </div>
      </div>
      <Tabs value={activeTab} onValueChange={handleTabChange}>
        <TabsList className="flex-wrap">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="extensions">Extensions</TabsTrigger>
          <TabsTrigger value="installed">Installed</TabsTrigger>
          <TabsTrigger value="partners">Partners</TabsTrigger>
          <TabsTrigger value="reviews">Reviews</TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="mt-4"><PlatformMarketOverview /></TabsContent>
        <TabsContent value="extensions" className="mt-4"><Extensions /></TabsContent>
        <TabsContent value="installed" className="mt-4"><Installed /></TabsContent>
        <TabsContent value="partners" className="mt-4"><Partners /></TabsContent>
        <TabsContent value="reviews" className="mt-4"><Reviews /></TabsContent>
      </Tabs>
    </div>
  );
}

export default AdminPlatformMarketplace;
