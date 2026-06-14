'use client';

import { Rocket, Calendar, CheckCircle2 } from 'lucide-react';
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

const launchDate = new Date('2024-08-15');
const today = new Date();
const daysToLaunch = Math.max(0, Math.ceil((launchDate.getTime() - today.getTime()) / 86400000));

const categories = [
  { name: 'Technical', total: 12, done: 9, color: 'bg-emerald-500' },
  { name: 'Content', total: 8, done: 5, color: 'bg-amber-500' },
  { name: 'Marketing', total: 10, done: 6, color: 'bg-blue-500' },
  { name: 'Legal', total: 6, done: 4, color: 'bg-purple-500' },
];

const totalItems = categories.reduce((s, c) => s + c.total, 0);
const completedItems = categories.reduce((s, c) => s + c.done, 0);
const readinessScore = Math.round((completedItems / totalItems) * 100);

const criticalItems = [
  { name: 'SSL certificate installed', done: true },
  { name: 'Payment gateway testing', done: true },
  { name: 'Data backup & recovery', done: false },
  { name: 'Legal compliance review', done: false },
];

export function LaunchOverview() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Readiness Score */}
        <Card>
          <CardContent className="p-4 flex flex-col items-center">
            <div className="relative size-24">
              <svg className="size-24 -rotate-90" viewBox="0 0 36 36">
                <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" className="text-muted/30" strokeWidth={3} />
                <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#059669" strokeWidth={3} strokeDasharray={`${readinessScore}, 100`} strokeLinecap="round" />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xl font-bold">{readinessScore}%</span>
              </div>
            </div>
            <p className="text-sm text-muted-foreground mt-2">Readiness Score</p>
          </CardContent>
        </Card>

        {/* Days to Launch */}
        <Card>
          <CardContent className="p-4 flex flex-col items-center justify-center">
            <Calendar className="size-8 text-emerald-600 mb-2" />
            <p className="text-3xl font-bold">{daysToLaunch}</p>
            <p className="text-sm text-muted-foreground">Days to Launch</p>
          </CardContent>
        </Card>

        {/* Completion */}
        <Card>
          <CardContent className="p-4 flex flex-col items-center justify-center">
            <CheckCircle2 className="size-8 text-emerald-600 mb-2" />
            <p className="text-3xl font-bold">{completedItems}/{totalItems}</p>
            <p className="text-sm text-muted-foreground">Items Completed</p>
          </CardContent>
        </Card>
      </div>

      {/* Category Progress */}
      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-base">Category Progress</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {categories.map((c) => (
            <div key={c.name} className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">{c.name}</span>
                <span className="text-muted-foreground">{c.done}/{c.total}</span>
              </div>
              <Progress value={(c.done / c.total) * 100} className="h-2" />
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Critical Items */}
      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-base flex items-center gap-2"><Rocket className="size-4 text-red-500" /> Critical / Blocking Items</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          {criticalItems.map((item) => (
            <div key={item.name} className="flex items-center gap-2 text-sm">
              <div className={`size-4 rounded-full border-2 flex items-center justify-center ${item.done ? 'border-emerald-500 bg-emerald-500' : 'border-red-400'}`}>
                {item.done && <CheckCircle2 className="size-3 text-white" />}
              </div>
              <span className={item.done ? 'line-through text-muted-foreground' : 'font-medium'}>{item.name}</span>
              {!item.done && <span className="text-xs px-1.5 py-0.5 rounded bg-red-50 dark:bg-red-950/30 text-red-600">Blocking</span>}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export default LaunchOverview;
