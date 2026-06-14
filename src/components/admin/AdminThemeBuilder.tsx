'use client';

import { Palette, LayoutGrid, Columns3, Square, Eye } from 'lucide-react';
import React, { useEffect, useState, useCallback } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { useUIStore } from '@/stores/ui-store';
import FooterBuilder from './theme-builder/FooterBuilder';
import HeaderBuilder from './theme-builder/HeaderBuilder';
import HomepageBuilder from './theme-builder/HomepageBuilder';
import ThemeConfigTab from './theme-builder/ThemeConfigTab';
import ThemeOverview from './theme-builder/ThemeOverview';
import type { ThemeConfigData, SectionItem, HeaderConfig, FooterConfig, ThemePreset } from './theme-builder/types';

type ThemeTab = 'overview' | 'config' | 'homepage' | 'header' | 'footer';

const SECTION_TAB_MAP: Record<string, ThemeTab> = {
  'theme-builder': 'overview',
  'theme-config': 'config',
  'theme-homepage': 'homepage',
  'theme-header': 'header',
  'theme-footer': 'footer',
};

const DEFAULT_CONFIG: ThemeConfigData = {
  colors: { primary: '#10b981', secondary: '#f59e0b', accent: '#8b5cf6', background: '#ffffff', text: '#1f2937' },
  fonts: { heading: 'Inter', body: 'Inter' },
  borderRadius: 8,
  customCSS: '',
};

const DEFAULT_SECTIONS: SectionItem[] = [
  { id: '1', type: 'hero', title: 'Hero Banner', enabled: true, settings: { headline: 'Welcome to ShopBD', subheadline: 'Discover amazing products' } },
  { id: '2', type: 'featured', title: 'Featured Products', enabled: true, settings: { title: 'Featured Products', maxProducts: 8 } },
  { id: '3', type: 'categories', title: 'Categories', enabled: true, settings: { title: 'Shop by Category' } },
  { id: '4', type: 'banner', title: 'Promotional Banner', enabled: true, settings: { bannerText: 'Special Offer!', link: '/sale' } },
  { id: '5', type: 'flash_deals', title: 'Flash Deals', enabled: true, settings: { timerHours: 24, maxDeals: 6 } },
  { id: '6', type: 'new_arrivals', title: 'New Arrivals', enabled: true, settings: { title: 'New Arrivals', maxProducts: 8 } },
  { id: '7', type: 'newsletter', title: 'Newsletter Signup', enabled: true, settings: { title: 'Subscribe to our newsletter' } },
];

const DEFAULT_HEADER: HeaderConfig = {
  logo: '',
  navigationItems: [
    { label: 'Home', url: '/' },
    { label: 'Shop', url: '/shop' },
    { label: 'Categories', url: '/categories' },
    { label: 'Deals', url: '/deals' },
  ],
  searchBar: true,
  cartIcon: true,
  announcementBar: { text: 'Free shipping on orders over ৳500!', backgroundColor: '#10b981', link: '', enabled: true },
  stickyHeader: true,
};

const DEFAULT_FOOTER: FooterConfig = {
  columns: 4,
  columnData: [
    { title: 'Quick Links', type: 'links', content: 'Home|/, Shop|/shop, About|/about, Contact|/contact' },
    { title: 'Categories', type: 'links', content: 'Electronics|/electronics, Fashion|/fashion, Home|/home, Beauty|/beauty' },
    { title: 'Customer Service', type: 'links', content: 'FAQ|/faq, Shipping|/shipping, Returns|/returns, Privacy|/privacy' },
    { title: 'Newsletter', type: 'newsletter', content: '' },
  ],
  socialLinks: [
    { platform: 'facebook', url: 'https://facebook.com' },
    { platform: 'instagram', url: 'https://instagram.com' },
  ],
  paymentIcons: ['visa', 'mastercard', 'bkash'],
  copyrightText: '© 2025 ShopBD. All rights reserved.',
};

export function AdminThemeBuilder() {
  const { adminSection, setAdminSection } = useUIStore();
  const [loading, setLoading] = useState(true);
  const [config, setConfig] = useState<ThemeConfigData>(DEFAULT_CONFIG);
  const [sections, setSections] = useState<SectionItem[]>(DEFAULT_SECTIONS);
  const [headerConfig, setHeaderConfig] = useState<HeaderConfig>(DEFAULT_HEADER);
  const [footerConfig, setFooterConfig] = useState<FooterConfig>(DEFAULT_FOOTER);

  const getActiveTab = (): ThemeTab => {
    return SECTION_TAB_MAP[adminSection] || 'overview';
  };

  const fetchThemeData = useCallback(async () => {
    try {
      const res = await fetch('/api/saas/tenant-theme');
      if (res.ok) {
        const json = await res.json();
        if (json.themeConfig || json) {
          const tc = json.themeConfig || json;
          setConfig({
            colors: {
              primary: tc.primaryColor || DEFAULT_CONFIG.colors.primary,
              secondary: tc.secondaryColor || DEFAULT_CONFIG.colors.secondary,
              accent: tc.accentColor || DEFAULT_CONFIG.colors.accent,
              background: tc.backgroundColor || DEFAULT_CONFIG.colors.background,
              text: tc.textColor || DEFAULT_CONFIG.colors.text,
            },
            fonts: {
              heading: tc.headingFont || DEFAULT_CONFIG.fonts.heading,
              body: tc.fontFamily || DEFAULT_CONFIG.fonts.body,
            },
            borderRadius: parseInt(tc.borderRadius) || DEFAULT_CONFIG.borderRadius,
            customCSS: tc.customCSS || '',
          });

          if (tc.homepageConfig) {
            try {
              const hpConfig = typeof tc.homepageConfig === 'string' ? JSON.parse(tc.homepageConfig) : tc.homepageConfig;
              if (hpConfig.sections) setSections(hpConfig.sections);
            } catch { /* use defaults */ }
          }
          if (tc.headerConfig) {
            try {
              const hConfig = typeof tc.headerConfig === 'string' ? JSON.parse(tc.headerConfig) : tc.headerConfig;
              setHeaderConfig(hConfig);
            } catch { /* use defaults */ }
          }
          if (tc.footerConfig) {
            try {
              const fConfig = typeof tc.footerConfig === 'string' ? JSON.parse(tc.footerConfig) : tc.footerConfig;
              setFooterConfig(fConfig);
            } catch { /* use defaults */ }
          }
        }
      }
    } catch {
      // Use defaults
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchThemeData(); }, [fetchThemeData]);

  const handleTabChange = (tab: string) => {
    const reverseMap: Record<string, string> = {
      overview: 'theme-builder', config: 'theme-config', homepage: 'theme-homepage',
      header: 'theme-header', footer: 'theme-footer',
    };
    setAdminSection(reverseMap[tab] as typeof adminSection);
  };

  const handleApplyPreset = (preset: ThemePreset) => {
    setConfig(preset.config);
  };

  if (loading) {
    return (
      <div className="p-4 lg:p-6 space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-[400px]" />
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Theme Builder</h1>
        <p className="text-muted-foreground">Customize your store appearance and layout.</p>
      </div>

      <Tabs value={getActiveTab()} onValueChange={handleTabChange}>
        <TabsList className="flex flex-wrap h-auto gap-1">
          <TabsTrigger value="overview" className="gap-2"><Eye className="h-4 w-4" /> Overview</TabsTrigger>
          <TabsTrigger value="config" className="gap-2"><Palette className="h-4 w-4" /> Theme Config</TabsTrigger>
          <TabsTrigger value="homepage" className="gap-2"><LayoutGrid className="h-4 w-4" /> Homepage</TabsTrigger>
          <TabsTrigger value="header" className="gap-2"><Columns3 className="h-4 w-4" /> Header</TabsTrigger>
          <TabsTrigger value="footer" className="gap-2"><Square className="h-4 w-4" /> Footer</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-6">
          <ThemeOverview activeConfig={config} onApplyPreset={handleApplyPreset} />
        </TabsContent>
        <TabsContent value="config" className="mt-6">
          <ThemeConfigTab config={config} onConfigChange={setConfig} />
        </TabsContent>
        <TabsContent value="homepage" className="mt-6">
          <HomepageBuilder sections={sections} onSectionsChange={setSections} />
        </TabsContent>
        <TabsContent value="header" className="mt-6">
          <HeaderBuilder config={headerConfig} onConfigChange={setHeaderConfig} />
        </TabsContent>
        <TabsContent value="footer" className="mt-6">
          <FooterBuilder config={footerConfig} onConfigChange={setFooterConfig} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default AdminThemeBuilder;
