'use client';

import {
  Sparkles,
  Loader2,
  TrendingUp,
  TrendingDown,
  Minus,
} from 'lucide-react';
import React, { useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
} from 'recharts';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { SalesForecastResult } from './types';

export function SalesForecast() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SalesForecastResult | null>(null);
  const [form, setForm] = useState({ productId: '', period: '30' });

  async function handleForecast() {
    if (!form.productId) {
      toast.error('Product ID is required');
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch('/api/ai/sales-forecast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: form.productId,
          months: parseInt(form.period) <= 30 ? 1 : parseInt(form.period) <= 60 ? 2 : 3,
        }),
      });
      if (res.ok) {
        const json = await res.json();
        const data: SalesForecastResult = json.data || {
          forecast: [],
          demandPredictions: [],
          seasonalTrends: [],
        };
        setResult(data);
        toast.success('Sales forecast generated');
      } else {
        toast.error('Failed to generate forecast');
      }
    } catch {
      toast.error('Failed to generate forecast');
    } finally {
      setLoading(false);
    }
  }

  function getTrendIcon(trend: string) {
    switch (trend) {
      case 'up': return <TrendingUp className="size-4 text-emerald-600" />;
      case 'down': return <TrendingDown className="size-4 text-red-600" />;
      default: return <Minus className="size-4 text-amber-600" />;
    }
  }

  return (
    <div className="space-y-4">
      {/* Input */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <TrendingUp className="size-5 text-emerald-600" />
            Sales Forecast
          </CardTitle>
          <CardDescription>AI-powered revenue and demand predictions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-3 items-end">
            <div className="flex-1 space-y-2">
              <Label>Product ID *</Label>
              <Input value={form.productId} onChange={(e) => setForm({ ...form, productId: e.target.value })} placeholder="Enter product ID" />
            </div>
            <div className="space-y-2">
              <Label>Period</Label>
              <Select value={form.period} onValueChange={(v) => setForm({ ...form, period: v })}>
                <SelectTrigger className="w-[140px]"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="30">Next 30 Days</SelectItem>
                  <SelectItem value="60">Next 60 Days</SelectItem>
                  <SelectItem value="90">Next 90 Days</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button className="bg-emerald-600 hover:bg-emerald-700 shrink-0" onClick={handleForecast} disabled={loading}>
              {loading ? <><Loader2 className="mr-2 size-4 animate-spin" /> Forecasting...</> : <><Sparkles className="mr-2 size-4" /> Forecast</>}
            </Button>
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-12 space-y-3">
          <Loader2 className="size-8 text-emerald-600 animate-spin" />
          <p className="text-sm text-muted-foreground">AI is generating forecast...</p>
        </div>
      ) : result ? (
        <div className="space-y-4">
          {/* Revenue Forecast Chart */}
          {result.forecast && result.forecast.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Revenue Forecast</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={result.forecast}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis dataKey="date" tick={{ fontSize: 11 }} className="text-muted-foreground" />
                      <YAxis tick={{ fontSize: 11 }} className="text-muted-foreground" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'hsl(var(--card))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px',
                          fontSize: '12px',
                        }}
                      />
                      <Area type="monotone" dataKey="upper" stroke="none" fill="hsl(152, 60%, 40%, 0.1)" name="Upper Bound" />
                      <Area type="monotone" dataKey="lower" stroke="none" fill="hsl(var(--background))" name="Lower Bound" />
                      <Area type="monotone" dataKey="revenue" stroke="hsl(152, 60%, 40%)" fill="hsl(152, 60%, 40%, 0.2)" strokeWidth={2} name="Predicted Revenue" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
                <p className="text-xs text-muted-foreground mt-2">Shaded area represents confidence interval</p>
              </CardContent>
            </Card>
          )}

          <div className="grid gap-4 lg:grid-cols-2">
            {/* Product Demand Predictions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Demand Predictions</CardTitle>
              </CardHeader>
              <CardContent>
                {result.demandPredictions && result.demandPredictions.length > 0 ? (
                  <div className="space-y-3">
                    {result.demandPredictions.map((pred, i) => (
                      <div key={i} className="flex items-center justify-between py-1.5">
                        <div className="flex items-center gap-2">
                          {getTrendIcon(pred.trend)}
                          <span className="text-sm font-medium">{pred.product}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm">{pred.demand} units</span>
                          <Badge
                            variant="secondary"
                            className={`text-xs capitalize ${
                              pred.trend === 'up' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400' :
                              pred.trend === 'down' ? 'bg-red-100 text-red-800 dark:bg-red-950/30 dark:text-red-400' :
                              'bg-amber-100 text-amber-800 dark:bg-amber-950/30 dark:text-amber-400'
                            }`}
                          >
                            {pred.trend}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-4">No demand predictions</p>
                )}
              </CardContent>
            </Card>

            {/* Seasonal Trends */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Seasonal Trends</CardTitle>
              </CardHeader>
              <CardContent>
                {result.seasonalTrends && result.seasonalTrends.length > 0 ? (
                  <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={result.seasonalTrends}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis dataKey="season" tick={{ fontSize: 11 }} className="text-muted-foreground" />
                        <YAxis tick={{ fontSize: 11 }} className="text-muted-foreground" />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: 'hsl(var(--card))',
                            border: '1px solid hsl(var(--border))',
                            borderRadius: '8px',
                            fontSize: '12px',
                          }}
                        />
                        <Bar dataKey="factor" fill="hsl(152, 60%, 40%)" radius={[4, 4, 0, 0]} name="Seasonal Factor" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-4">No seasonal data</p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
          <TrendingUp className="size-12 mb-3 opacity-20" />
          <p className="font-medium">No forecast yet</p>
          <p className="text-sm">Enter a product ID and click forecast</p>
        </div>
      )}
    </div>
  );
}
