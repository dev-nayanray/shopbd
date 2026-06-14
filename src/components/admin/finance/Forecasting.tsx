'use client';

import { TrendingUp, TrendingDown, Minus, AlertTriangle } from 'lucide-react';
import React, { useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';

type Scenario = 'optimistic' | 'realistic' | 'pessimistic';

const scenarios: Record<Scenario, { revenue: number[]; expenses: number[]; label: string; color: string }> = {
  optimistic: { revenue: [44.2, 48, 52, 57, 62, 68], expenses: [19.3, 20, 21, 22, 23, 24], label: 'Optimistic', color: '#059669' },
  realistic: { revenue: [44.2, 46, 49, 52, 55, 58], expenses: [19.3, 20, 21.5, 23, 24, 25], label: 'Realistic', color: '#f59e0b' },
  pessimistic: { revenue: [44.2, 43, 44, 45, 46, 47], expenses: [19.3, 21, 23, 25, 27, 29], label: 'Pessimistic', color: '#ef4444' },
};

const months = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const assumptions = [
  { name: 'Customer Growth Rate', optimistic: '15%/mo', realistic: '8%/mo', pessimistic: '2%/mo' },
  { name: 'Avg Order Value', optimistic: '৳2,800', realistic: '৳2,400', pessimistic: '৳1,900' },
  { name: 'Churn Rate', optimistic: '3%', realistic: '5%', pessimistic: '8%' },
  { name: 'CAC', optimistic: '৳350', realistic: '৳500', pessimistic: '৳750' },
];

export function Forecasting() {
  const [scenario, setScenario] = useState<Scenario>('realistic');
  const s = scenarios[scenario];

  const chartData = months.map((m, i) => ({
    month: m,
    revenue: s.revenue[i],
    expenses: s.expenses[i],
    netIncome: s.revenue[i] - s.expenses[i],
  }));

  const netIncome6m = chartData.reduce((sum, d) => sum + d.netIncome, 0);
  const trend = chartData[5].netIncome > chartData[0].netIncome;

  return (
    <div className="space-y-6">
      {/* Scenario Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Select value={scenario} onValueChange={(v) => setScenario(v as Scenario)}>
            <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="optimistic">🟢 Optimistic</SelectItem>
              <SelectItem value="realistic">🟡 Realistic</SelectItem>
              <SelectItem value="pessimistic">🔴 Pessimistic</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground">6M Net Forecast:</span>
          <span className={`font-bold ${netIncome6m > 0 ? 'text-emerald-600' : 'text-red-600'}`}>
            ৳{netIncome6m.toFixed(1)}L
          </span>
          {trend ? <TrendingUp className="size-4 text-emerald-600" /> : <TrendingDown className="size-4 text-red-600" />}
        </div>
      </div>

      {/* Forecast Chart */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Revenue / Expense Forecast ({s.label})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v: number) => `৳${v}L`} />
                <Legend />
                <Area type="monotone" dataKey="revenue" stroke="#059669" fill="#059669" fillOpacity={0.15} strokeWidth={2} name="Revenue" />
                <Area type="monotone" dataKey="expenses" stroke="#ef4444" fill="#ef4444" fillOpacity={0.1} strokeWidth={2} name="Expenses" />
                <Area type="monotone" dataKey="netIncome" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.1} strokeWidth={2} name="Net Income" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Key Assumptions */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <AlertTriangle className="size-4 text-amber-500" /> Key Assumptions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="py-2 text-left text-muted-foreground font-medium">Metric</th>
                  <th className="py-2 text-right text-emerald-600 font-medium">Optimistic</th>
                  <th className="py-2 text-right text-amber-600 font-medium">Realistic</th>
                  <th className="py-2 text-right text-red-600 font-medium">Pessimistic</th>
                </tr>
              </thead>
              <tbody>
                {assumptions.map((a) => (
                  <tr key={a.name} className="border-b last:border-0">
                    <td className="py-2 font-medium">{a.name}</td>
                    <td className="py-2 text-right text-muted-foreground">{a.optimistic}</td>
                    <td className="py-2 text-right text-muted-foreground">{a.realistic}</td>
                    <td className="py-2 text-right text-muted-foreground">{a.pessimistic}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default Forecasting;
