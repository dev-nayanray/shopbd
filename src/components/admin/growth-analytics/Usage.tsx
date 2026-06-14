'use client';

import { Activity, Clock, MousePointer, BarChart3 } from 'lucide-react';
import React from 'react';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

const dauMauData = [
  { date: 'Mon', dau: 4200 }, { date: 'Tue', dau: 4800 }, { date: 'Wed', dau: 5100 },
  { date: 'Thu', dau: 4900 }, { date: 'Fri', dau: 5500 }, { date: 'Sat', dau: 6200 },
  { date: 'Sun', dau: 5800 },
];
const mau = 28500;
const avgDau = dauMauData.reduce((s, d) => s + d.dau, 0) / dauMauData.length;

const features = [
  { name: 'Product Search', adoption: 87, users: 24780 },
  { name: 'Cart & Checkout', adoption: 72, users: 20520 },
  { name: 'Wishlist', adoption: 45, users: 12825 },
  { name: 'Reviews & Ratings', adoption: 38, users: 10830 },
  { name: 'Flash Deals', adoption: 62, users: 17670 },
  { name: 'Vendor Chat', adoption: 28, users: 7980 },
  { name: 'Loyalty Points', adoption: 34, users: 9690 },
  { name: 'Referral Program', adoption: 15, users: 4275 },
];

const sessionData = [
  { day: 'Mon', avg: 4.2 }, { day: 'Tue', avg: 4.5 }, { day: 'Wed', avg: 4.8 },
  { day: 'Thu', avg: 4.3 }, { day: 'Fri', avg: 5.1 }, { day: 'Sat', avg: 6.2 },
  { day: 'Sun', avg: 5.7 },
];

export function Usage() {
  const dauMauRatio = ((avgDau / mau) * 100).toFixed(1);

  return (
    <div className="space-y-6">
      {/* DAU/MAU + Session */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="size-10 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 flex items-center justify-center">
                <Activity className="size-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Avg DAU</p>
                <p className="text-xl font-bold">{Math.round(avgDau).toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="size-10 rounded-lg bg-amber-50 dark:bg-amber-950/30 flex items-center justify-center">
                <BarChart3 className="size-5 text-amber-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">DAU/MAU Ratio</p>
                <p className="text-xl font-bold">{dauMauRatio}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="size-10 rounded-lg bg-blue-50 dark:bg-blue-950/30 flex items-center justify-center">
                <Clock className="size-5 text-blue-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Avg Session</p>
                <p className="text-xl font-bold">4.8 min</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* DAU Trend */}
      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-base">Daily Active Users</CardTitle></CardHeader>
        <CardContent>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dauMauData}>
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Area type="monotone" dataKey="dau" stroke="#059669" fill="#059669" fillOpacity={0.15} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Feature Adoption */}
      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-base">Feature Adoption Rates</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {features.map((f) => (
            <div key={f.name} className="space-y-1">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">{f.name}</span>
                <span className="text-muted-foreground">{f.adoption}% · {f.users.toLocaleString()} users</span>
              </div>
              <Progress value={f.adoption} className="h-2" />
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Session Duration */}
      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-base">Avg Session Duration (min)</CardTitle></CardHeader>
        <CardContent>
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sessionData}>
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="avg" fill="#059669" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default Usage;
