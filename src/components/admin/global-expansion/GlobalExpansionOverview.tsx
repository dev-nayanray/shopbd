'use client';

import { Globe, Languages, DollarSign, TrendingUp } from 'lucide-react';
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

const METRICS = [
  { label: 'Active Regions', value: 3, icon: Globe, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-950/30' },
  { label: 'Languages', value: 7, icon: Languages, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-950/30' },
  { label: 'Payment Methods', value: 8, icon: DollarSign, color: 'text-purple-600', bg: 'bg-purple-50 dark:bg-purple-950/30' },
  { label: 'Global Revenue', value: '$5.1M', icon: TrendingUp, color: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-950/30' },
];

const REVENUE_BY_REGION = [
  { region: 'North America', revenue: 2400, pct: 47, color: 'bg-emerald-500' },
  { region: 'Europe', revenue: 1800, pct: 35, color: 'bg-blue-500' },
  { region: 'Asia Pacific', revenue: 900, pct: 18, color: 'bg-purple-500' },
];

const TOP_COUNTRIES = [
  { country: '🇺🇸 United States', revenue: '$1.4M', orders: '12,450' },
  { country: '🇬🇧 United Kingdom', revenue: '$620K', orders: '5,200' },
  { country: '🇩🇪 Germany', revenue: '$480K', orders: '3,800' },
  { country: '🇯🇵 Japan', revenue: '$380K', orders: '2,100' },
  { country: '🇫🇷 France', revenue: '$320K', orders: '2,800' },
];

export function GlobalExpansionOverview() {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {METRICS.map((m) => (
          <Card key={m.label}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">{m.label}</span>
                <div className={`size-8 rounded-lg ${m.bg} flex items-center justify-center`}><m.icon className={`size-4 ${m.color}`} /></div>
              </div>
              <div className={`text-2xl font-bold ${m.color}`}>{m.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardContent className="p-4 space-y-3">
            <h3 className="text-sm font-semibold">Revenue by Region</h3>
            {REVENUE_BY_REGION.map((r) => (
              <div key={r.region} className="space-y-1">
                <div className="flex justify-between text-sm"><span>{r.region}</span><span className="font-medium">${(r.revenue / 1000).toFixed(1)}M ({r.pct}%)</span></div>
                <Progress value={r.pct} className="h-2" />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <h3 className="text-sm font-semibold mb-3">Top Countries</h3>
            <div className="space-y-2">
              {TOP_COUNTRIES.map((c) => (
                <div key={c.country} className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50">
                  <span className="text-sm">{c.country}</span>
                  <div className="text-right">
                    <div className="text-sm font-semibold">{c.revenue}</div>
                    <div className="text-xs text-muted-foreground">{c.orders} orders</div>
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

export default GlobalExpansionOverview;
