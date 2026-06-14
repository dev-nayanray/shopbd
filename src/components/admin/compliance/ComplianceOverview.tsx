'use client';

import { Shield, FileText, Clock, CheckCircle, Scale } from 'lucide-react';
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

const METRICS = [
  { label: 'Compliance Score', value: '87%', icon: Shield, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-950/30' },
  { label: 'Pending Requests', value: 5, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-950/30' },
  { label: 'Published Policies', value: 2, icon: FileText, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-950/30' },
  { label: 'Data Exports', value: 3, icon: CheckCircle, color: 'text-purple-600', bg: 'bg-purple-50 dark:bg-purple-950/30' },
];

const COMPLIANCE_BREAKDOWN = [
  { area: 'GDPR', score: 87, color: 'bg-emerald-500' },
  { area: 'Cookie Consent', score: 92, color: 'bg-emerald-500' },
  { area: 'Data Export', score: 75, color: 'bg-amber-500' },
  { area: 'Policy Status', score: 65, color: 'bg-red-500' },
];

const RECENT_ACTIVITY = [
  { action: 'DSR processed', detail: 'bob.w@email.com — Portability', time: '2h ago' },
  { action: 'Policy updated', detail: 'Return Policy v1.5 → Review', time: '4h ago' },
  { action: 'Cookie consent', detail: 'Marketing category disabled', time: '1d ago' },
  { action: 'Data export', detail: 'john.doe@email.com — Completed', time: '2d ago' },
];

export function ComplianceOverview() {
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
        <Card>
          <CardContent className="p-4 space-y-3">
            <h3 className="text-sm font-semibold flex items-center gap-2"><Scale className="size-4" />Compliance Breakdown</h3>
            {COMPLIANCE_BREAKDOWN.map((c) => (
              <div key={c.area} className="space-y-1">
                <div className="flex justify-between text-sm"><span>{c.area}</span><span className="font-medium">{c.score}%</span></div>
                <Progress value={c.score} className="h-2" />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <h3 className="text-sm font-semibold mb-3">Recent Activity</h3>
            <div className="space-y-3">
              {RECENT_ACTIVITY.map((a, i) => (
                <div key={i} className="flex items-start gap-3 text-sm">
                  <div className="size-2 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                  <div>
                    <div className="font-medium">{a.action}</div>
                    <div className="text-muted-foreground text-xs">{a.detail} · {a.time}</div>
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

export default ComplianceOverview;
