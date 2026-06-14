'use client';

import {
  TrendingUp, Loader2,
} from 'lucide-react';
import React, { useState } from 'react';
import { AreaChart, Area, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { formatPrice } from '@/lib/utils-ecommerce';

interface ForecastData {
  forecast: { date: string; predicted: number; lower: number; upper: number }[];
  type: string;
  summary: string;
}

export function ForecastTab() {
  const [data, setData] = useState<ForecastData | null>(null);
  const [loading, setLoading] = useState(false);
  const [forecastType, setForecastType] = useState('sales');
  const [periods, setPeriods] = useState('30');

  async function generateForecast() {
    setLoading(true);
    setData(null);
    try {
      const res = await fetch('/api/saas/ai/forecast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: forecastType, periods: parseInt(periods) || 30 }),
      });
      if (res.ok) {
        const json = await res.json();
        setData(json.data || json);
        toast.success('Forecast generated');
      } else { toast.error('Failed to generate forecast'); }
    } catch { toast.error('Failed to generate forecast'); }
    finally { setLoading(false); }
  }

  // Seasonal pattern detection (mock)
  const seasonalPatterns = [
    { month: 'Ramadan', impact: '+35%', category: 'Food & Groceries' },
    { month: 'Eid', impact: '+52%', category: 'Fashion' },
    { month: 'Pohela Boishakh', impact: '+28%', category: 'All Categories' },
    { month: 'Durga Puja', impact: '+41%', category: 'Fashion & Gifts' },
  ];

  // Inventory needs prediction
  const inventoryPredictions = [
    { product: 'Rice (5kg)', currentStock: 240, predictedNeed: 380, status: 'understocked' },
    { product: 'Smartphone X', currentStock: 85, predictedNeed: 62, status: 'overstocked' },
    { product: 'T-Shirt Premium', currentStock: 150, predictedNeed: 145, status: 'optimal' },
    { product: 'Face Cream', currentStock: 30, predictedNeed: 90, status: 'understocked' },
  ];

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Demand & Revenue Forecasting</CardTitle>
          <CardDescription>AI-powered predictions for planning</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label>Forecast Type</Label>
              <Select value={forecastType} onValueChange={setForecastType}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="sales">Sales</SelectItem>
                  <SelectItem value="inventory">Inventory</SelectItem>
                  <SelectItem value="revenue">Revenue</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2"><Label>Periods (days)</Label><Input type="number" value={periods} onChange={(e) => setPeriods(e.target.value)} /></div>
            <div className="flex items-end">
              <Button className="bg-emerald-600 hover:bg-emerald-700 w-full" onClick={generateForecast} disabled={loading}>
                {loading ? <Loader2 className="size-4 mr-2 animate-spin" /> : <TrendingUp className="size-4 mr-2" />}
                {loading ? 'Forecasting...' : 'Generate Forecast'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {loading && <div className="flex items-center justify-center p-12"><Loader2 className="size-8 animate-spin text-emerald-600" /><span className="ml-3 text-muted-foreground">AI is analyzing historical data...</span></div>}

      {data && !loading && (
        <>
          {data.summary && (
            <Card className="border-emerald-200 bg-emerald-50 dark:bg-emerald-950/30 dark:border-emerald-800">
              <CardContent className="p-4"><p className="text-sm text-emerald-700 dark:text-emerald-300">{data.summary}</p></CardContent>
            </Card>
          )}
          <Card>
            <CardHeader><CardTitle className="text-base">Demand Forecast Chart</CardTitle><CardDescription className="capitalize">{data.type} forecast with confidence intervals</CardDescription></CardHeader>
            <CardContent>
              <div className="h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.forecast || []}>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => forecastType === 'revenue' ? `৳${(v / 1000).toFixed(0)}k` : v.toLocaleString()} />
                    <Tooltip formatter={(value: number, name: string) => [forecastType === 'revenue' ? formatPrice(value) : value.toLocaleString(), name]} />
                    <Area type="monotone" dataKey="upper" stroke="none" fill="#10b981" fillOpacity={0.1} />
                    <Area type="monotone" dataKey="lower" stroke="none" fill="#ffffff" fillOpacity={1} />
                    <Line type="monotone" dataKey="predicted" stroke="#10b981" strokeWidth={2} dot={{ fill: '#10b981', r: 3 }} />
                    <Line type="monotone" dataKey="upper" stroke="#10b981" strokeWidth={0.5} strokeDasharray="3 3" dot={false} />
                    <Line type="monotone" dataKey="lower" stroke="#10b981" strokeWidth={0.5} strokeDasharray="3 3" dot={false} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Forecast Data</CardTitle></CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto max-h-96">
                <Table>
                  <TableHeader><TableRow><TableHead>Date</TableHead><TableHead>Predicted</TableHead><TableHead>Lower Bound</TableHead><TableHead>Upper Bound</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {(data.forecast || []).slice(0, 30).map((d, i) => (
                      <TableRow key={i}>
                        <TableCell className="text-sm">{d.date}</TableCell>
                        <TableCell className="font-semibold text-emerald-600">{forecastType === 'revenue' ? formatPrice(d.predicted) : d.predicted.toLocaleString()}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{forecastType === 'revenue' ? formatPrice(d.lower) : d.lower.toLocaleString()}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{forecastType === 'revenue' ? formatPrice(d.upper) : d.upper.toLocaleString()}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle className="text-base">Seasonal Pattern Detection</CardTitle><CardDescription>Identified seasonal trends</CardDescription></CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader><TableRow><TableHead>Event</TableHead><TableHead>Impact</TableHead><TableHead>Category</TableHead></TableRow></TableHeader>
              <TableBody>
                {seasonalPatterns.map((p, i) => (
                  <TableRow key={i}>
                    <TableCell className="font-medium">{p.month}</TableCell>
                    <TableCell><Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">{p.impact}</Badge></TableCell>
                    <TableCell className="text-sm text-muted-foreground">{p.category}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Inventory Needs Prediction</CardTitle></CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader><TableRow><TableHead>Product</TableHead><TableHead>Current</TableHead><TableHead>Predicted Need</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
              <TableBody>
                {inventoryPredictions.map((p, i) => (
                  <TableRow key={i}>
                    <TableCell className="font-medium">{p.product}</TableCell>
                    <TableCell>{p.currentStock}</TableCell>
                    <TableCell>{p.predictedNeed}</TableCell>
                    <TableCell><Badge className={p.status === 'understocked' ? 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300' : p.status === 'overstocked' ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300' : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'}>{p.status}</Badge></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
