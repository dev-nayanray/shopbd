'use client';

import { Headphones, Clock, CheckCircle, Bot, TrendingUp } from 'lucide-react';
import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';

const METRICS = [
  { label: 'Open Tickets', value: 24, icon: Headphones, color: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-950/30' },
  { label: 'SLA Compliance', value: '94%', icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-950/30' },
  { label: 'Avg Response Time', value: '2.4h', icon: Clock, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-950/30' },
  { label: 'AI Resolution Rate', value: '78%', icon: Bot, color: 'text-purple-600', bg: 'bg-purple-50 dark:bg-purple-950/30' },
];

const SLA_BY_PRIORITY = [
  { priority: 'Critical', compliance: 98, color: 'bg-red-500' },
  { priority: 'High', compliance: 95, color: 'bg-orange-500' },
  { priority: 'Medium', compliance: 91, color: 'bg-amber-500' },
  { priority: 'Low', compliance: 88, color: 'bg-emerald-500' },
];

const TICKET_TREND = [
  { day: 'Mon', created: 18, resolved: 15 },
  { day: 'Tue', created: 22, resolved: 20 },
  { day: 'Wed', created: 16, resolved: 18 },
  { day: 'Thu', created: 28, resolved: 24 },
  { day: 'Fri', created: 20, resolved: 22 },
  { day: 'Sat', created: 8, resolved: 10 },
  { day: 'Sun', created: 5, resolved: 6 },
];

export function SupportOpsOverview() {
  const [loading, setLoading] = useState(false);

  if (loading) return <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28" />)}</div>;

  const maxTickets = Math.max(...TICKET_TREND.map((t) => Math.max(t.created, t.resolved)));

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
        {/* SLA by Priority */}
        <Card>
          <CardContent className="p-4 space-y-3">
            <h3 className="text-sm font-semibold flex items-center gap-2"><TrendingUp className="size-4" />SLA Compliance by Priority</h3>
            {SLA_BY_PRIORITY.map((s) => (
              <div key={s.priority} className="space-y-1">
                <div className="flex justify-between text-sm"><span>{s.priority}</span><span className="font-medium">{s.compliance}%</span></div>
                <Progress value={s.compliance} className="h-2" />
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Weekly Ticket Trend */}
        <Card>
          <CardContent className="p-4">
            <h3 className="text-sm font-semibold mb-3">Weekly Ticket Trend</h3>
            <div className="flex items-end gap-2 h-32">
              {TICKET_TREND.map((t) => (
                <div key={t.day} className="flex-1 flex flex-col items-center gap-1">
                  <div className="w-full flex gap-0.5 items-end" style={{ height: 100 }}>
                    <div className="flex-1 bg-amber-400 rounded-t" style={{ height: `${(t.created / maxTickets) * 100}%` }} />
                    <div className="flex-1 bg-emerald-500 rounded-t" style={{ height: `${(t.resolved / maxTickets) * 100}%` }} />
                  </div>
                  <span className="text-[10px] text-muted-foreground">{t.day}</span>
                </div>
              ))}
            </div>
            <div className="flex gap-4 mt-2 text-xs">
              <span className="flex items-center gap-1"><span className="size-2.5 rounded bg-amber-400" />Created</span>
              <span className="flex items-center gap-1"><span className="size-2.5 rounded bg-emerald-500" />Resolved</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default SupportOpsOverview;
