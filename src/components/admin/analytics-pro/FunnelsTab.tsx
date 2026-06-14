'use client';

import { Filter, TrendingDown, Lightbulb, ArrowRight } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, Legend,
} from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import type { FunnelData } from './types';

export function FunnelsTab() {
  const [data, setData] = useState<FunnelData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchFunnels(); }, []);

  async function fetchFunnels() {
    setLoading(true);
    try {
      const res = await fetch('/api/saas/analytics/funnels');
      if (res.ok) {
        const json = await res.json();
        const d = json.data || json;
        setData({
          steps: d.steps || [],
          comparison: d.comparison || [
            { period: 'This Month', conversionRate: 3.8 },
            { period: 'Last Month', conversionRate: 3.2 },
            { period: '2 Months Ago', conversionRate: 2.9 },
          ],
          suggestions: d.suggestions || [
            { step: 'Add to Cart', suggestion: 'Add one-click add to cart buttons on product cards', impact: 'High' },
            { step: 'Checkout', suggestion: 'Reduce form fields and add guest checkout', impact: 'High' },
            { step: 'View Product', suggestion: 'Improve product image quality and add 360° views', impact: 'Medium' },
            { step: 'Purchase', suggestion: 'Add trust badges and multiple payment options', impact: 'Medium' },
          ],
        });
      }
    } catch {
      setData({
        steps: [
          { name: 'Visit', count: 48500, rate: 100, dropOff: 0 },
          { name: 'View Product', count: 29100, rate: 60, dropOff: 40 },
          { name: 'Add to Cart', count: 11640, rate: 24, dropOff: 60 },
          { name: 'Checkout', count: 5238, rate: 10.8, dropOff: 55 },
          { name: 'Purchase', count: 1843, rate: 3.8, dropOff: 65 },
        ],
        comparison: [
          { period: 'This Month', conversionRate: 3.8 },
          { period: 'Last Month', conversionRate: 3.2 },
          { period: '2 Months Ago', conversionRate: 2.9 },
        ],
        suggestions: [
          { step: 'Add to Cart', suggestion: 'Add one-click add to cart buttons on product cards', impact: 'High' },
          { step: 'Checkout', suggestion: 'Reduce form fields and add guest checkout', impact: 'High' },
          { step: 'View Product', suggestion: 'Improve product image quality and add 360° views', impact: 'Medium' },
          { step: 'Purchase', suggestion: 'Add trust badges and multiple payment options', impact: 'Medium' },
        ],
      });
    } finally { setLoading(false); }
  }

  if (loading) return <Skeleton className="h-[400px]" />;

  const steps = data?.steps || [];
  const maxCount = Math.max(...steps.map((s) => s.count), 1);

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader><CardTitle className="text-base flex items-center gap-2"><Filter className="size-4 text-emerald-600" /> Conversion Funnel</CardTitle><CardDescription>Customer journey from visit to purchase</CardDescription></CardHeader>
        <CardContent>
          <div className="flex items-end justify-center gap-2 min-h-[400px] py-8">
            {steps.map((step, i) => {
              const widthPct = (step.count / maxCount) * 100;
              return (
                <div key={i} className="flex flex-col items-center gap-2 flex-1 max-w-[160px]">
                  {i > 0 && (
                    <div className="flex flex-col items-center gap-1">
                      <div className="flex items-center gap-1 text-xs text-red-500">
                        <TrendingDown className="size-3" />
                        {step.dropOff}% drop-off
                      </div>
                      <ArrowRight className="size-4 text-muted-foreground" />
                    </div>
                  )}
                  <div
                    className="w-full rounded-t-lg transition-all"
                    style={{
                      height: `${Math.max(widthPct, 5)}%`,
                      minHeight: '40px',
                      background: `linear-gradient(to top, #10b981, #34d399)`,
                    }}
                  />
                  <div className="text-center">
                    <div className="text-sm font-semibold">{step.name}</div>
                    <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400">{step.count.toLocaleString()}</div>
                    <div className="text-xs text-muted-foreground">{step.rate.toFixed(1)}% overall</div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle className="text-base">Funnel Comparison by Period</CardTitle></CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data?.comparison || []}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis dataKey="period" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} domain={[0, 10]} tickFormatter={(v) => `${v}%`} />
                  <Tooltip formatter={(value: number) => [`${value}%`, 'Conversion Rate']} />
                  <Line type="monotone" dataKey="conversionRate" stroke="#10b981" strokeWidth={2} dot={{ fill: '#10b981', r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Lightbulb className="size-4 text-amber-500" /> Optimization Suggestions</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-[300px] overflow-y-auto">
              {data?.suggestions?.map((s, i) => (
                <div key={i} className="flex items-start gap-3 p-3 rounded-lg border">
                  <div className="flex size-8 items-center justify-center rounded-lg bg-emerald-50 dark:bg-emerald-950/30 shrink-0">
                    <Lightbulb className="size-4 text-amber-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{s.step}</span>
                      <Badge variant={s.impact === 'High' ? 'default' : 'outline'} className={s.impact === 'High' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' : ''}>
                        {s.impact} Impact
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">{s.suggestion}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Drop-off Rates per Step</CardTitle></CardHeader>
        <CardContent>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={steps.filter((s) => s.dropOff > 0)}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
                <Tooltip formatter={(value: number) => [`${value}%`, 'Drop-off Rate']} />
                <Bar dataKey="dropOff" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
