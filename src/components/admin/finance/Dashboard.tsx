'use client';

import { ArrowUpRight, ArrowDownRight, Calculator, TrendingUp } from 'lucide-react';
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, Legend } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';

const plData = [
  { month: 'Jan', gross: 1280000, net: 640000 },
  { month: 'Feb', gross: 1400000, net: 720000 },
  { month: 'Mar', gross: 1520000, net: 810000 },
  { month: 'Apr', gross: 1640000, net: 870000 },
  { month: 'May', gross: 1740000, net: 930000 },
  { month: 'Jun', gross: 1768000, net: 950000 },
];

const cashFlowData = [
  { month: 'Jan', operating: 980000, investing: -200000, financing: 0 },
  { month: 'Feb', operating: 1050000, investing: -150000, financing: 300000 },
  { month: 'Mar', operating: 1120000, investing: -100000, financing: 0 },
  { month: 'Apr', operating: 1190000, investing: -180000, financing: 0 },
  { month: 'May', operating: 1240000, investing: -120000, financing: 500000 },
  { month: 'Jun', operating: 1280000, investing: -90000, financing: 0 },
];

const fmt = (v: number) => `৳${(v / 100000).toFixed(1)}L`;

const ratios = [
  { name: 'Gross Margin', value: 62.4, target: 60, color: 'bg-emerald-500' },
  { name: 'Net Margin', value: 34.7, target: 30, color: 'bg-emerald-500' },
  { name: 'Burn Rate', value: 19.3, target: 25, color: 'bg-amber-500' },
];

export function Dashboard() {
  const runway = 8.2;
  return (
    <div className="space-y-6">
      {/* Key Ratios */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {ratios.map((r) => (
          <Card key={r.name}>
            <CardContent className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">{r.name}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full ${r.name === 'Burn Rate' ? 'bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400' : 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400'}`}>
                  {r.value}%
                </span>
              </div>
              <Progress value={(r.value / (r.target * 1.5)) * 100} className="h-2" />
              <p className="text-xs text-muted-foreground">Target: {r.target}%</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Runway Card */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="size-10 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 flex items-center justify-center">
                <Calculator className="size-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Cash Runway</p>
                <p className="text-2xl font-bold">{runway} months</p>
              </div>
            </div>
            <span className="text-xs text-emerald-600 flex items-center gap-1">
              <ArrowUpRight className="size-3" /> Healthy
            </span>
          </div>
        </CardContent>
      </Card>

      {/* P&L Summary */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">P&L Summary (Gross vs Net)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={plData}>
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tickFormatter={fmt} tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v: number) => fmt(v)} />
                <Bar dataKey="gross" fill="#059669" radius={[4, 4, 0, 0]} name="Gross Profit" />
                <Bar dataKey="net" fill="#34d399" radius={[4, 4, 0, 0]} name="Net Profit" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Cash Flow */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Cash Flow Statement</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={cashFlowData}>
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tickFormatter={fmt} tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v: number) => fmt(v)} />
                <Legend />
                <Line type="monotone" dataKey="operating" stroke="#059669" strokeWidth={2} name="Operating" />
                <Line type="monotone" dataKey="investing" stroke="#ef4444" strokeWidth={2} name="Investing" />
                <Line type="monotone" dataKey="financing" stroke="#3b82f6" strokeWidth={2} name="Financing" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default Dashboard;
