'use client';

import { Shield, Clock, AlertTriangle, Activity, TrendingUp } from 'lucide-react';
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

const METRICS = [
  { label: 'Uptime SLA', value: '99.97%', icon: Shield, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-950/30' },
  { label: 'MTTR', value: '12 min', icon: Clock, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-950/30' },
  { label: 'Incidents (30d)', value: 3, icon: AlertTriangle, color: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-950/30' },
  { label: 'Availability', value: '99.99%', icon: Activity, color: 'text-purple-600', bg: 'bg-purple-50 dark:bg-purple-950/30' },
];

const AVAILABILITY_HISTORY = [
  { month: 'Oct', uptime: 99.95 },
  { month: 'Nov', uptime: 99.98 },
  { month: 'Dec', uptime: 99.97 },
  { month: 'Jan', uptime: 99.99 },
  { month: 'Feb', uptime: 99.96 },
  { month: 'Mar', uptime: 99.97 },
];

const INCIDENT_LOG = [
  { date: '2025-02-28', service: 'CDN Origin', severity: 'medium', duration: '2h 15m', resolved: true },
  { date: '2025-02-15', service: 'Email Service', severity: 'high', duration: '45m', resolved: true },
  { date: '2025-01-28', service: 'Search Engine', severity: 'low', duration: '15m', resolved: true },
];

export function ReliabilityOverview() {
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
        {/* Availability Chart */}
        <Card>
          <CardContent className="p-4">
            <h3 className="text-sm font-semibold flex items-center gap-2 mb-3"><TrendingUp className="size-4" />Monthly Uptime</h3>
            <div className="flex items-end gap-3 h-32">
              {AVAILABILITY_HISTORY.map((m) => {
                const height = ((m.uptime - 99.9) / 0.1) * 100;
                return (
                  <div key={m.month} className="flex-1 flex flex-col items-center gap-1">
                    <div className="w-full flex items-end" style={{ height: 100 }}>
                      <div className={`w-full rounded-t ${m.uptime >= 99.99 ? 'bg-emerald-500' : m.uptime >= 99.97 ? 'bg-emerald-400' : 'bg-amber-400'}`} style={{ height: `${Math.max(height, 10)}%` }} />
                    </div>
                    <span className="text-[10px] text-muted-foreground">{m.month}</span>
                  </div>
                );
              })}
            </div>
            <div className="mt-2 text-center text-xs text-muted-foreground">
              SLA Target: 99.95% · Current Streak: 180 days
            </div>
          </CardContent>
        </Card>

        {/* Recent Incidents */}
        <Card>
          <CardContent className="p-4">
            <h3 className="text-sm font-semibold mb-3">Recent Incidents</h3>
            <div className="space-y-3">
              {INCIDENT_LOG.map((inc, i) => (
                <div key={i} className="flex items-start gap-3 text-sm">
                  <div className={`size-2 rounded-full mt-1.5 shrink-0 ${inc.severity === 'high' ? 'bg-red-500' : inc.severity === 'medium' ? 'bg-amber-500' : 'bg-blue-500'}`} />
                  <div>
                    <div className="font-medium">{inc.service}</div>
                    <div className="text-xs text-muted-foreground">{inc.date} · {inc.duration} · {inc.severity}</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default ReliabilityOverview;
