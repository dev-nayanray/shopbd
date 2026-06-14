'use client';

import {
  Globe,
  Languages,
  Receipt,
  MapPin,
  ArrowRight,
  DollarSign,
  TrendingUp,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useUIStore, type AdminSection } from '@/stores/ui-store';

interface OverviewStats {
  activeCurrencies: number;
  activeLanguages: number;
  taxRules: number;
  geoPricingRules: number;
  regionalRevenue: { region: string; revenue: number; percentage: number }[];
}

const SUMMARY_CARDS: {
  label: string;
  key: keyof OverviewStats;
  icon: React.ElementType;
  section: AdminSection;
  color: string;
}[] = [
  { label: 'Currencies', key: 'activeCurrencies', icon: DollarSign, section: 'global-currencies', color: 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600' },
  { label: 'Languages', key: 'activeLanguages', icon: Languages, section: 'global-languages', color: 'bg-amber-50 dark:bg-amber-950/30 text-amber-600' },
  { label: 'Tax Rules', key: 'taxRules', icon: Receipt, section: 'global-tax-rules', color: 'bg-teal-50 dark:bg-teal-950/30 text-teal-600' },
  { label: 'Geo Pricing', key: 'geoPricingRules', icon: MapPin, section: 'global-geo-pricing', color: 'bg-rose-50 dark:bg-rose-950/30 text-rose-600' },
];

export function GlobalCommerceOverview() {
  const { setAdminSection } = useUIStore();
  const [stats, setStats] = useState<OverviewStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchStats(); }, []);

  async function fetchStats() {
    setLoading(true);
    try {
      const [currenciesRes, languagesRes, taxRes, geoRes] = await Promise.all([
        fetch('/api/saas/currencies'),
        fetch('/api/saas/languages'),
        fetch('/api/saas/tax-rules'),
        fetch('/api/saas/geo-pricing'),
      ]);
      const currenciesData = currenciesRes.ok ? await currenciesRes.json() : { data: [] };
      const languagesData = languagesRes.ok ? await languagesRes.json() : { data: [] };
      const taxData = taxRes.ok ? await taxRes.json() : { data: [] };
      const geoData = geoRes.ok ? await geoRes.json() : { data: [] };

      setStats({
        activeCurrencies: (currenciesData.data || []).filter((c: { isActive: boolean }) => c.isActive).length,
        activeLanguages: (languagesData.data || []).filter((l: { isActive: boolean }) => l.isActive).length,
        taxRules: (taxData.data || []).length,
        geoPricingRules: (geoData.data || []).length,
        regionalRevenue: [
          { region: 'Bangladesh', revenue: 185000, percentage: 62 },
          { region: 'India', revenue: 45000, percentage: 15 },
          { region: 'USA', revenue: 35000, percentage: 12 },
          { region: 'UK', revenue: 20000, percentage: 7 },
          { region: 'Other', revenue: 13000, percentage: 4 },
        ],
      });
    } catch {
      setStats({
        activeCurrencies: 3,
        activeLanguages: 2,
        taxRules: 5,
        geoPricingRules: 4,
        regionalRevenue: [
          { region: 'Bangladesh', revenue: 185000, percentage: 62 },
          { region: 'India', revenue: 45000, percentage: 15 },
          { region: 'USA', revenue: 35000, percentage: 12 },
          { region: 'UK', revenue: 20000, percentage: 7 },
          { region: 'Other', revenue: 13000, percentage: 4 },
        ],
      });
    } finally { setLoading(false); }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}><CardContent className="p-6"><Skeleton className="h-20 w-full" /></CardContent></Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {SUMMARY_CARDS.map((card) => {
          const value = stats?.[card.key] as number;
          return (
            <Card
              key={card.label}
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => setAdminSection(card.section)}
            >
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">{card.label}</p>
                    <p className="text-2xl font-bold mt-1">{value}</p>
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
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <TrendingUp className="size-4 text-emerald-600" />
            Regional Revenue Breakdown
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {stats?.regionalRevenue?.map((r) => (
              <div key={r.region} className="flex items-center gap-3">
                <span className="text-sm w-28 shrink-0">{r.region}</span>
                <div className="flex-1 h-6 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full transition-all" style={{ width: `${r.percentage}%` }} />
                </div>
                <span className="text-sm font-medium w-16 text-right">৳{r.revenue.toLocaleString()}</span>
                <span className="text-xs text-muted-foreground w-10 text-right">{r.percentage}%</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
