'use client';

import { TrendingUp, RefreshCw } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import type { DemandForecast } from './types';

export function Forecast() {
  const [forecasts, setForecasts] = useState<DemandForecast[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchForecasts = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/scm/demand-forecasts?limit=100');
      const data = await res.json();
      setForecasts(data.forecasts || data.data || []);
    } catch { toast.error('Failed to fetch forecasts'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchForecasts(); }, []);

  const avgConfidence = forecasts.length ? Math.round(forecasts.reduce((s, f) => s + f.confidence, 0) / forecasts.length) : 0;
  const methods = [...new Set(forecasts.map(f => f.method))];

  if (loading) return <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28" />)}</div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Demand Forecast</h3>
        <Button variant="outline" size="sm" onClick={fetchForecasts}><RefreshCw className="mr-1 size-3.5" />Refresh</Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Forecasts', value: forecasts.length, color: 'text-emerald-600' },
          { label: 'Avg Confidence', value: `${avgConfidence}%`, color: 'text-blue-600' },
          { label: 'Methods', value: methods.length, color: 'text-amber-600' },
          { label: 'Products', value: new Set(forecasts.map(f => f.productId).filter(Boolean)).size, color: 'text-purple-600' },
        ].map(s => <Card key={s.label}><CardContent className="p-4"><p className={`text-2xl font-bold ${s.color}`}>{s.value}</p><p className="text-xs text-muted-foreground">{s.label}</p></CardContent></Card>)}
      </div>

      {/* Confidence Chart */}
      <Card>
        <CardHeader><CardTitle className="text-base flex items-center gap-2"><TrendingUp className="size-4" />Confidence Levels</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {forecasts.slice(0, 10).map(f => {
            const confPct = Math.round(f.confidence);
            const barColor = confPct >= 80 ? 'bg-emerald-500' : confPct >= 60 ? 'bg-amber-500' : 'bg-red-500';
            return (
              <div key={f.id} className="flex items-center gap-3">
                <span className="text-xs font-mono w-16 truncate">{f.productId?.substring(0, 8) || 'N/A'}</span>
                <div className="flex-1 bg-muted rounded-full h-2"><div className={`${barColor} h-2 rounded-full`} style={{ width: `${confPct}%` }} /></div>
                <span className="text-xs font-medium w-10 text-right">{confPct}%</span>
              </div>
            );
          })}
          {forecasts.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">No forecasts available</p>}
        </CardContent>
      </Card>

      {/* Forecast Details */}
      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-base">Forecast Details</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {forecasts.slice(0, 20).map(f => (
              <div key={f.id} className="flex items-center justify-between p-3 rounded-lg border">
                <div>
                  <p className="text-sm font-medium">Demand: {f.predictedDemand}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(f.periodStart).toLocaleDateString()} - {new Date(f.periodEnd).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">{f.method}</Badge>
                  {f.actualDemand !== null && <Badge variant="outline">Actual: {f.actualDemand}</Badge>}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
