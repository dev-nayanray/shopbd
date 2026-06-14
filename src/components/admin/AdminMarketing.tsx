'use client';

import {
  Tag, Zap, Gift, Users, Award, Link2, Mail, Bell, BarChart3,
} from 'lucide-react';
import React from 'react';
import { AffiliatesManager } from '@/components/admin/marketing/AffiliatesManager';
import { CouponsManager } from '@/components/admin/marketing/CouponsManager';
import { EmailCampaignsManager } from '@/components/admin/marketing/EmailCampaignsManager';
import { FlashDealsManager } from '@/components/admin/marketing/FlashDealsManager';
import { GiftCardsManager } from '@/components/admin/marketing/GiftCardsManager';
import { LoyaltyManager } from '@/components/admin/marketing/LoyaltyManager';
import { MarketingAnalytics } from '@/components/admin/marketing/MarketingAnalytics';
import { PushNotificationsManager } from '@/components/admin/marketing/PushNotificationsManager';
import { ReferralsManager } from '@/components/admin/marketing/ReferralsManager';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useUIStore, type AdminSection } from '@/stores/ui-store';

// ─── Types ───────────────────────────────────────────────────────────────────

type MarketingTab =
  | 'overview'
  | 'coupons'
  | 'flash-deals'
  | 'gift-cards'
  | 'referrals'
  | 'loyalty'
  | 'affiliates'
  | 'email-campaigns'
  | 'push';

// ─── Tab Configuration ───────────────────────────────────────────────────────

const TAB_CONFIG: Array<{
  value: MarketingTab;
  label: string;
  icon: React.ElementType;
  adminSection: AdminSection;
}> = [
  { value: 'overview', label: 'Overview', icon: BarChart3, adminSection: 'marketing' },
  { value: 'coupons', label: 'Coupons', icon: Tag, adminSection: 'marketing-coupons' },
  { value: 'flash-deals', label: 'Flash Deals', icon: Zap, adminSection: 'marketing-flash-deals' },
  { value: 'gift-cards', label: 'Gift Cards', icon: Gift, adminSection: 'marketing-gift-cards' },
  { value: 'referrals', label: 'Referrals', icon: Users, adminSection: 'marketing-referrals' },
  { value: 'loyalty', label: 'Loyalty', icon: Award, adminSection: 'marketing-loyalty' },
  { value: 'affiliates', label: 'Affiliates', icon: Link2, adminSection: 'marketing-affiliates' },
  { value: 'email-campaigns', label: 'Email', icon: Mail, adminSection: 'marketing-email-campaigns' },
  { value: 'push', label: 'Push', icon: Bell, adminSection: 'marketing-push' },
];

// ─── Helper: Map adminSection to tab ─────────────────────────────────────────

function sectionToTab(section: AdminSection): MarketingTab {
  const match = TAB_CONFIG.find((t) => t.adminSection === section);
  return match ? match.value : 'overview';
}

// ─── Component ───────────────────────────────────────────────────────────────

export function AdminMarketing() {
  const { adminSection, setAdminSection } = useUIStore();
  const activeTab = sectionToTab(adminSection);

  // Sync tab changes back to adminSection
  function handleTabChange(value: string) {
    const tab = value as MarketingTab;
    const match = TAB_CONFIG.find((t) => t.value === tab);
    if (match) {
      setAdminSection(match.adminSection);
    }
  }

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Marketing</h1>
        <p className="text-muted-foreground">Manage promotions, campaigns, and referral programs</p>
      </div>

      {/* Tab-Based Layout */}
      <Tabs value={activeTab} onValueChange={handleTabChange}>
        <TabsList className="flex-wrap h-auto gap-1 bg-muted/50 p-1">
          {TAB_CONFIG.map((tab) => (
            <TabsTrigger
              key={tab.value}
              value={tab.value}
              className="gap-1.5 text-xs data-[state=active]:bg-emerald-600 data-[state=active]:text-white"
            >
              <tab.icon className="size-3.5" />
              <span className="hidden sm:inline">{tab.label}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="overview" className="mt-4">
          <MarketingAnalytics />
        </TabsContent>

        <TabsContent value="coupons" className="mt-4">
          <CouponsManager />
        </TabsContent>

        <TabsContent value="flash-deals" className="mt-4">
          <FlashDealsManager />
        </TabsContent>

        <TabsContent value="gift-cards" className="mt-4">
          <GiftCardsManager />
        </TabsContent>

        <TabsContent value="referrals" className="mt-4">
          <ReferralsManager />
        </TabsContent>

        <TabsContent value="loyalty" className="mt-4">
          <LoyaltyManager />
        </TabsContent>

        <TabsContent value="affiliates" className="mt-4">
          <AffiliatesManager />
        </TabsContent>

        <TabsContent value="email-campaigns" className="mt-4">
          <EmailCampaignsManager />
        </TabsContent>

        <TabsContent value="push" className="mt-4">
          <PushNotificationsManager />
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default AdminMarketing;
