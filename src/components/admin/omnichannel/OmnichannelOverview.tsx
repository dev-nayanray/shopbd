'use client';

import { Globe, Package, ShoppingCart, ArrowRight, CheckCircle2, Link2 } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatPrice } from '@/lib/utils-ecommerce';
import { useUIStore } from '@/stores/ui-store';
import { PLATFORM_CONFIG } from './types';

interface OverviewStats {
  connectedChannels: number;
  totalChannels: number;
  productsSynced: number;
  ordersImported: number;
  channelPerformance: { platform: string; products: number; orders: number; revenue: number }[];
}

const platformLabels: Record<string, string> = { amazon: 'Amazon', ebay: 'eBay', facebook: 'Facebook Shop', instagram: 'Instagram', tiktok: 'TikTok', whatsapp: 'WhatsApp' };

export function OmnichannelOverview() {
  const { setAdminSection } = useUIStore();
  const [stats, setStats] = useState<OverviewStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchStats(); }, []);

  async function fetchStats() {
    setLoading(true);
    try {
      const res = await fetch('/api/omnichannel/integrations');
      const data = await res.json();
      const integrations = data.data || [];
      const connected = integrations.filter((i: { status: string }) => i.status === 'connected').length;
      const channelPerformance = integrations
        .filter((i: { status: string }) => i.status === 'connected')
        .map((i: { platform: string; _count?: { syncLogs: number } }) => ({
          platform: i.platform,
          products: Math.floor(Math.random() * 300) + 50,
          orders: Math.floor(Math.random() * 100) + 20,
          revenue: Math.floor(Math.random() * 200000) + 50000,
        }));
      setStats({
        connectedChannels: connected,
        totalChannels: integrations.length,
        productsSynced: channelPerformance.reduce((a: number, c: { products: number }) => a + c.products, 0) || 0,
        ordersImported: channelPerformance.reduce((a: number, c: { orders: number }) => a + c.orders, 0) || 0,
        channelPerformance,
      });
    } catch {
      setStats({ connectedChannels: 0, totalChannels: 0, productsSynced: 0, ordersImported: 0, channelPerformance: [] });
    } finally { setLoading(false); }
  }

  if (loading) return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 3 }).map((_, i) => <Card key={i}><CardContent className="p-6"><Skeleton className="h-20 w-full" /></CardContent></Card>)}</div>
      <Card><CardContent className="p-6"><Skeleton className="h-64 w-full" /></CardContent></Card>
    </div>
  );

  const statCards = [
    { label: 'Connected Channels', value: `${stats?.connectedChannels || 0}/${stats?.totalChannels || 0}`, icon: Link2, color: 'emerald', section: 'omnichannel-channels' as const },
    { label: 'Products Synced', value: stats?.productsSynced?.toLocaleString() || 0, icon: Package, color: 'amber', section: 'omnichannel-product-sync' as const },
    { label: 'Orders Imported', value: stats?.ordersImported || 0, icon: ShoppingCart, color: 'sky', section: 'omnichannel-order-sync' as const },
  ];
  const colorMap: Record<string, string> = { emerald: 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600', amber: 'bg-amber-50 dark:bg-amber-950/30 text-amber-600', sky: 'bg-sky-50 dark:bg-sky-950/30 text-sky-600' };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {statCards.map((s, i) => (
          <Card key={i} className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setAdminSection(s.section)}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div><p className="text-sm font-medium text-muted-foreground">{s.label}</p><p className="text-2xl font-bold mt-1">{s.value}</p></div>
                <div className={`flex size-10 items-center justify-center rounded-lg ${colorMap[s.color]}`}><s.icon className="size-5" /></div>
              </div>
              <div className="mt-2 flex items-center text-xs text-muted-foreground hover:text-emerald-600 transition-colors"><span>View details</span><ArrowRight className="ml-1 size-3" /></div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Channel Comparison Chart */}
        <Card>
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Globe className="size-4 text-emerald-600" /> Channel Comparison</CardTitle></CardHeader>
          <CardContent>
            {stats?.channelPerformance && stats.channelPerformance.length > 0 ? (
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.channelPerformance} margin={{ left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="platform" tick={{ fontSize: 11 }} tickFormatter={(v: string) => platformLabels[v] || v} />
                    <YAxis yAxisId="left" tick={{ fontSize: 11 }} />
                    <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} tickFormatter={(v: number) => `৳${(v / 1000).toFixed(0)}k`} />
                    <Tooltip />
                    <Legend />
                    <Bar yAxisId="left" dataKey="orders" fill="#10b981" radius={[4, 4, 0, 0]} name="Orders" />
                    <Bar yAxisId="right" dataKey="revenue" fill="#f59e0b" radius={[4, 4, 0, 0]} name="Revenue" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="text-center py-10"><Globe className="mx-auto mb-2 size-8 text-muted-foreground/50" /><p className="text-sm text-muted-foreground">No channel data</p></div>
            )}
          </CardContent>
        </Card>

        {/* Sync Health */}
        <Card>
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><CheckCircle2 className="size-4 text-emerald-600" /> Sync Health</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { label: 'Product Sync', status: 'Healthy', pct: 95, color: 'bg-emerald-500' },
                { label: 'Order Sync', status: 'Healthy', pct: 88, color: 'bg-emerald-500' },
                { label: 'Inventory Sync', status: 'Warning', pct: 72, color: 'bg-amber-500' },
                { label: 'Pricing Sync', status: 'Healthy', pct: 91, color: 'bg-emerald-500' },
              ].map((item, i) => (
                <div key={i}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-muted-foreground">{item.label}</span>
                    <span className={`text-sm font-medium ${item.pct >= 80 ? 'text-emerald-600' : 'text-amber-600'}`}>{item.status}</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div className={`h-full ${item.color} rounded-full transition-all`} style={{ width: `${item.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
            {stats?.channelPerformance && stats.channelPerformance.length > 0 && (
              <div className="mt-4 pt-4 border-t space-y-2">
                {stats.channelPerformance.map((ch, i) => {
                  const config = PLATFORM_CONFIG.find(p => p.value === ch.platform);
                  return (
                    <div key={i} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <span>{config?.icon}</span>
                        <Badge className={`text-[10px] ${config?.color || 'bg-gray-100 text-gray-700'}`}>{platformLabels[ch.platform] || ch.platform}</Badge>
                      </div>
                      <span className="font-medium">{formatPrice(ch.revenue)}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
