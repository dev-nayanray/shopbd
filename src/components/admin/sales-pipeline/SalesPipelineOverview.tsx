'use client';

import { TrendingUp, DollarSign, Target, BarChart3 } from 'lucide-react';
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

const METRICS = [
  { label: 'Pipeline Value', value: '$483k', icon: DollarSign, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-950/30' },
  { label: 'Win Rate', value: '38%', icon: Target, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-950/30' },
  { label: 'Avg Deal Size', value: '$83k', icon: TrendingUp, color: 'text-purple-600', bg: 'bg-purple-50 dark:bg-purple-950/30' },
  { label: 'Open Deals', value: 12, icon: BarChart3, color: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-950/30' },
];

const STAGE_PIPELINE = [
  { stage: 'Discovery', count: 4, value: 120, probability: 25 },
  { stage: 'Proposal', count: 3, value: 98, probability: 50 },
  { stage: 'Negotiation', count: 3, value: 185, probability: 75 },
  { stage: 'Closed Won', count: 2, value: 80, probability: 100 },
];

const FORECAST = [
  { month: 'Jan', committed: 45, bestCase: 68 },
  { month: 'Feb', committed: 52, bestCase: 80 },
  { month: 'Mar', committed: 68, bestCase: 105 },
  { month: 'Apr', committed: 75, bestCase: 120 },
  { month: 'May', committed: 90, bestCase: 145 },
  { month: 'Jun', committed: 95, bestCase: 160 },
];

export function SalesPipelineOverview() {
  const maxForecast = Math.max(...FORECAST.map((f) => f.bestCase));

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
        {/* Pipeline by Stage */}
        <Card>
          <CardContent className="p-4 space-y-3">
            <h3 className="text-sm font-semibold">Pipeline by Stage</h3>
            {STAGE_PIPELINE.map((s) => (
              <div key={s.stage} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span>{s.stage}</span>
                  <span className="font-medium">{s.count} deals · ${s.value}k · {s.probability}% prob</span>
                </div>
                <Progress value={s.probability} className="h-2" />
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Forecast Chart */}
        <Card>
          <CardContent className="p-4">
            <h3 className="text-sm font-semibold mb-3">Revenue Forecast ($k)</h3>
            <div className="flex items-end gap-3 h-32">
              {FORECAST.map((f) => (
                <div key={f.month} className="flex-1 flex flex-col items-center gap-1">
                  <div className="w-full flex gap-0.5 items-end" style={{ height: 100 }}>
                    <div className="flex-1 bg-emerald-400 rounded-t" style={{ height: `${(f.committed / maxForecast) * 100}%` }} />
                    <div className="flex-1 bg-emerald-200 dark:bg-emerald-800 rounded-t" style={{ height: `${(f.bestCase / maxForecast) * 100}%` }} />
                  </div>
                  <span className="text-[10px] text-muted-foreground">{f.month}</span>
                </div>
              ))}
            </div>
            <div className="flex gap-4 mt-2 text-xs">
              <span className="flex items-center gap-1"><span className="size-2.5 rounded bg-emerald-400" />Committed</span>
              <span className="flex items-center gap-1"><span className="size-2.5 rounded bg-emerald-200 dark:bg-emerald-800" />Best Case</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default SalesPipelineOverview;
