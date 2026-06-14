'use client';

import { ArrowDownRight, ArrowRight, Users, ShoppingCart, RotateCcw, Megaphone } from 'lucide-react';
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

const funnelSteps = [
  { name: 'Sign Up', count: 10000, rate: 100, icon: Users, color: '#059669' },
  { name: 'First Purchase', count: 5800, rate: 58, icon: ShoppingCart, color: '#34d399' },
  { name: 'Repeat Purchase', count: 2900, rate: 29, icon: RotateCcw, color: '#f59e0b' },
  { name: 'Advocate', count: 870, rate: 8.7, icon: Megaphone, color: '#ef4444' },
];

const dropOffData = funnelSteps.slice(0, -1).map((step, i) => ({
  from: step.name,
  dropOff: step.count - funnelSteps[i + 1].count,
  dropRate: ((step.count - funnelSteps[i + 1].count) / step.count * 100).toFixed(1),
}));

export function Funnel() {
  const maxCount = funnelSteps[0].count;
  return (
    <div className="space-y-6">
      {/* Funnel Visualization */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Activation Funnel</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {funnelSteps.map((step, i) => {
              const widthPct = (step.count / maxCount) * 100;
              return (
                <div key={step.name} className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <step.icon className="size-4" style={{ color: step.color }} />
                      <span className="font-medium">{step.name}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-muted-foreground">{step.count.toLocaleString()}</span>
                      <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-muted">{step.rate}%</span>
                    </div>
                  </div>
                  <div className="relative h-8 rounded-lg bg-muted/30 overflow-hidden">
                    <div
                      className="absolute inset-y-0 left-0 rounded-lg transition-all"
                      style={{ width: `${widthPct}%`, backgroundColor: step.color, opacity: 0.8 }}
                    />
                  </div>
                  {i < funnelSteps.length - 1 && (
                    <div className="flex justify-center">
                      <ArrowDownRight className="size-4 text-muted-foreground" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Drop-off Analysis */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Drop-off Analysis</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {dropOffData.map((d) => (
              <div key={d.from} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{d.from}</span>
                  <span className="text-red-600 text-xs font-medium">
                    -{d.dropOff.toLocaleString()} ({d.dropRate}%)
                  </span>
                </div>
                <Progress value={100 - parseFloat(d.dropRate)} className="h-2" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Conversion Chart */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Step Conversion Rates</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={funnelSteps}>
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} domain={[0, 100]} />
                <Tooltip />
                <Bar dataKey="rate" radius={[4, 4, 0, 0]}>
                  {funnelSteps.map((s, i) => <Cell key={i} fill={s.color} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default Funnel;
