'use client';

import { TrendingUp, Users, HeartPulse, Star } from 'lucide-react';
import React from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const activationData = [
  { month: 'Jan', rate: 42 }, { month: 'Feb', rate: 45 }, { month: 'Mar', rate: 48 },
  { month: 'Apr', rate: 52 }, { month: 'May', rate: 55 }, { month: 'Jun', rate: 58 },
];
const retentionData = [
  { month: 'Jan', rate: 68 }, { month: 'Feb', rate: 70 }, { month: 'Mar', rate: 72 },
  { month: 'Apr', rate: 69 }, { month: 'May', rate: 74 }, { month: 'Jun', rate: 76 },
];

const cards = [
  { title: 'Activation Rate', value: '58%', change: '+3%', icon: TrendingUp, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-950/30' },
  { title: 'Retention (30d)', value: '76%', change: '+2%', icon: Users, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-950/30' },
  { title: 'Churn Rate', value: '4.2%', change: '-0.8%', icon: HeartPulse, color: 'text-red-600', bg: 'bg-red-50 dark:bg-red-950/30' },
  { title: 'NPS Score', value: '72', change: '+5', icon: Star, color: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-950/30' },
];

export function GrowthAnalyticsOverview() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => (
          <Card key={c.title}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">{c.title}</p>
                  <p className="text-xl font-bold mt-1">{c.value}</p>
                  <span className={`text-xs font-medium ${c.title === 'Churn Rate' ? 'text-emerald-600' : c.color}`}>
                    {c.change}
                  </span>
                </div>
                <div className={`size-10 rounded-lg flex items-center justify-center ${c.bg}`}>
                  <c.icon className={`size-5 ${c.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base">Activation Rate Trend</CardTitle></CardHeader>
          <CardContent>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={activationData}>
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} domain={[0, 100]} />
                  <Tooltip />
                  <Area type="monotone" dataKey="rate" stroke="#059669" fill="#059669" fillOpacity={0.15} strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base">Retention Rate Trend</CardTitle></CardHeader>
          <CardContent>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={retentionData}>
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} domain={[0, 100]} />
                  <Tooltip />
                  <Line type="monotone" dataKey="rate" stroke="#059669" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default GrowthAnalyticsOverview;
