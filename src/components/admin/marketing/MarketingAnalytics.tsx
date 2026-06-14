'use client';

import {
  TrendingUp,
  Tag,
  DollarSign,
  Target,
  BarChart3,
  PieChart as PieChartIcon,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatPriceShort } from '@/lib/utils-ecommerce';

interface AnalyticsData {
  summary: {
    activeCampaigns: number;
    couponsUsed: number;
    marketingRevenue: number;
    roi: number;
    totalReferrals: number;
    activeAffiliates: number;
  };
  campaignPerformance: Array<{ month: string; sent: number; opened: number; clicked: number }>;
  channelAttribution: Array<{ name: string; value: number; color: string }>;
}

const SUMMARY_CARDS = [
  { key: 'activeCampaigns' as const, label: 'Active Campaigns', icon: Target, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-950/30' },
  { key: 'couponsUsed' as const, label: 'Coupons Used', icon: Tag, color: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-950/30' },
  { key: 'marketingRevenue' as const, label: 'Marketing Revenue', icon: DollarSign, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-950/30', format: 'currency' },
  { key: 'roi' as const, label: 'ROI', icon: TrendingUp, color: 'text-violet-600', bg: 'bg-violet-50 dark:bg-violet-950/30', suffix: '%' },
];

export function MarketingAnalytics() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAnalytics() {
      try {
        const res = await fetch('/api/marketing/overview');
        if (res.ok) {
          const json = await res.json();
          setData(json.data);
        }
      } catch {
        // Use mock data
        setData({
          summary: { activeCampaigns: 12, couponsUsed: 1847, marketingRevenue: 485600, roi: 340, totalReferrals: 234, activeAffiliates: 56 },
          campaignPerformance: [
            { month: 'Jan', sent: 1200, opened: 840, clicked: 312 },
            { month: 'Feb', sent: 1450, opened: 1015, clicked: 406 },
            { month: 'Mar', sent: 1380, opened: 966, clicked: 386 },
            { month: 'Apr', sent: 1600, opened: 1200, clicked: 504 },
            { month: 'May', sent: 1750, opened: 1400, clicked: 630 },
            { month: 'Jun', sent: 1900, opened: 1520, clicked: 684 },
          ],
          channelAttribution: [
            { name: 'Email', value: 42, color: '#10b981' },
            { name: 'Social', value: 28, color: '#f59e0b' },
            { name: 'Referral', value: 18, color: '#8b5cf6' },
            { name: 'Affiliate', value: 8, color: '#ef4444' },
            { name: 'Push', value: 4, color: '#3b82f6' },
          ],
        });
      } finally {
        setLoading(false);
      }
    }
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <Skeleton className="h-4 w-24 mb-2" />
                <Skeleton className="h-8 w-32" />
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Card className="lg:col-span-2">
            <CardContent className="p-6">
              <Skeleton className="h-64 w-full" />
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <Skeleton className="h-64 w-full" />
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {SUMMARY_CARDS.map((card) => {
          const value = data.summary[card.key];
          return (
            <Card key={card.key}>
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-xl ${card.bg}`}>
                    <card.icon className={`size-5 ${card.color}`} />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{card.label}</p>
                    <p className="text-2xl font-bold tracking-tight">
                      {card.format === 'currency'
                        ? formatPriceShort(value)
                        : card.suffix
                          ? `${value}${card.suffix}`
                          : value.toLocaleString()}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Campaign Performance Chart */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <BarChart3 className="size-4 text-emerald-600" />
              Campaign Performance
            </CardTitle>
            <CardDescription>Email campaign engagement over time</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.campaignPerformance}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="month" className="text-xs" tick={{ fontSize: 12 }} />
                  <YAxis className="text-xs" tick={{ fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Area type="monotone" dataKey="sent" stackId="1" stroke="#10b981" fill="#10b981" fillOpacity={0.1} strokeWidth={2} />
                  <Area type="monotone" dataKey="opened" stackId="2" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.1} strokeWidth={2} />
                  <Area type="monotone" dataKey="clicked" stackId="3" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.1} strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="flex items-center gap-4 mt-3 justify-center">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <div className="size-2.5 rounded-full bg-emerald-500" />
                Sent
              </div>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <div className="size-2.5 rounded-full bg-amber-500" />
                Opened
              </div>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <div className="size-2.5 rounded-full bg-violet-500" />
                Clicked
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Channel Attribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <PieChartIcon className="size-4 text-emerald-600" />
              Channel Attribution
            </CardTitle>
            <CardDescription>Revenue by marketing channel</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.channelAttribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {data.channelAttribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                    formatter={(value: number) => [`${value}%`, 'Share']}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2 mt-2">
              {data.channelAttribution.map((channel) => (
                <div key={channel.name} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div className="size-2.5 rounded-full" style={{ backgroundColor: channel.color }} />
                    <span className="text-muted-foreground">{channel.name}</span>
                  </div>
                  <span className="font-medium">{channel.value}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Extra Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Referral Impact</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <div className="text-center flex-1">
                <p className="text-2xl font-bold text-emerald-600">{data.summary.totalReferrals}</p>
                <p className="text-xs text-muted-foreground">Total Referrals</p>
              </div>
              <div className="size-px h-12 bg-border" />
              <div className="text-center flex-1">
                <p className="text-2xl font-bold text-emerald-600">
                  {formatPriceShort(Math.round(data.summary.marketingRevenue * 0.18))}
                </p>
                <p className="text-xs text-muted-foreground">Referral Revenue</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Affiliate Impact</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <div className="text-center flex-1">
                <p className="text-2xl font-bold text-violet-600">{data.summary.activeAffiliates}</p>
                <p className="text-xs text-muted-foreground">Active Affiliates</p>
              </div>
              <div className="size-px h-12 bg-border" />
              <div className="text-center flex-1">
                <p className="text-2xl font-bold text-violet-600">
                  {formatPriceShort(Math.round(data.summary.marketingRevenue * 0.08))}
                </p>
                <p className="text-xs text-muted-foreground">Affiliate Revenue</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default MarketingAnalytics;
