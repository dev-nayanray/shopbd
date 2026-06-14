'use client';

import { Settings, Store, Mail, CreditCard, Shield, Palette, LayoutGrid } from 'lucide-react';
import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useUIStore } from '@/stores/ui-store';
import { BrandingSettings } from './settings/BrandingSettings';
import { EmailSettings } from './settings/EmailSettings';
import { GeneralSettings } from './settings/GeneralSettings';
import { PaymentSettings } from './settings/PaymentSettings';
import { SecuritySettings } from './settings/SecuritySettings';
import { SettingsOverview } from './settings/SettingsOverview';

const tabMap: Record<string, string> = {
  'settings': 'overview',
  'settings-general': 'general',
  'settings-email': 'email',
  'settings-payment': 'payment',
  'settings-security': 'security',
  'settings-branding': 'branding',
};
const reverseMap: Record<string, string> = Object.fromEntries(
  Object.entries(tabMap).map(([k, v]) => [v, k])
);

export function AdminSettings() {
  const adminSection = useUIStore((s) => s.adminSection);
  const navigate = useUIStore((s) => s.navigate);
  const activeTab = tabMap[adminSection] || 'overview';

  const handleTabChange = (value: string) => {
    const section = reverseMap[value];
    if (section) navigate(section);
  };

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <Settings className="size-6 text-emerald-600" /> Settings
        </h1>
        <p className="text-muted-foreground">Manage your store configuration and preferences</p>
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-6">
        <TabsList className="w-full sm:w-auto flex-wrap h-auto gap-1 bg-muted p-1">
          <TabsTrigger value="overview" className="gap-2"><LayoutGrid className="size-4" /> Overview</TabsTrigger>
          <TabsTrigger value="general" className="gap-2"><Store className="size-4" /> General</TabsTrigger>
          <TabsTrigger value="email" className="gap-2"><Mail className="size-4" /> Email</TabsTrigger>
          <TabsTrigger value="payment" className="gap-2"><CreditCard className="size-4" /> Payment</TabsTrigger>
          <TabsTrigger value="security" className="gap-2"><Shield className="size-4" /> Security</TabsTrigger>
          <TabsTrigger value="branding" className="gap-2"><Palette className="size-4" /> Branding</TabsTrigger>
        </TabsList>
        <TabsContent value="overview"><SettingsOverview onNavigate={handleTabChange} /></TabsContent>
        <TabsContent value="general"><GeneralSettings /></TabsContent>
        <TabsContent value="email"><EmailSettings /></TabsContent>
        <TabsContent value="payment"><PaymentSettings /></TabsContent>
        <TabsContent value="security"><SecuritySettings /></TabsContent>
        <TabsContent value="branding"><BrandingSettings /></TabsContent>
      </Tabs>
    </div>
  );
}

export default AdminSettings;
