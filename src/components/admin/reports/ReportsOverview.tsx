'use client';

import {
  FileBarChart, Download, Clock, CheckCircle2, Plus,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDate } from '@/lib/utils-ecommerce';
import type { ReportItem } from './types';

const TYPE_COLOR: Record<string, string> = {
  sales: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
  inventory: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
  customer: 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300',
  vendor: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
  financial: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300',
};

const QUICK_CARDS = [
  { type: 'sales', name: 'Sales Report', icon: '📊', description: 'Generate a quick sales summary' },
  { type: 'inventory', name: 'Inventory Report', icon: '📦', description: 'Current stock overview' },
  { type: 'customer', name: 'Customer Report', icon: '👥', description: 'Customer metrics snapshot' },
  { type: 'financial', name: 'Financial Report', icon: '💰', description: 'Revenue and expense summary' },
];

export function ReportsOverview() {
  const [recentReports, setRecentReports] = useState<ReportItem[]>([]);
  const [scheduledCount, setScheduledCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchData(); }, []);

  async function fetchData() {
    setLoading(true);
    try {
      const res = await fetch('/api/saas/reports?page=1&limit=5');
      if (res.ok) {
        const json = await res.json();
        setRecentReports(json.data || []);
        const scheduled = (json.data || []).filter((r: ReportItem) => r.schedule && r.schedule !== 'manual');
        setScheduledCount(scheduled.length);
      }
    } catch { console.error('Failed to fetch reports'); }
    finally { setLoading(false); }
  }

  async function handleQuickGenerate(type: string) {
    try {
      const res = await fetch('/api/saas/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: `Quick ${type} Report`, type, format: 'csv', schedule: 'manual' }),
      });
      if (res.ok) {
        toast.success('Report generated');
        const json = await res.json();
        if (json.id) window.open(`/api/saas/reports/${json.id}?download=true`, '_blank');
      }
    } catch { toast.error('Failed to generate'); }
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Total Reports</CardTitle></CardHeader>
          <CardContent><div className="text-2xl font-bold">{recentReports.length}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Scheduled</CardTitle></CardHeader>
          <CardContent><div className="text-2xl font-bold text-emerald-600">{scheduledCount}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Generated Today</CardTitle></CardHeader>
          <CardContent><div className="text-2xl font-bold text-emerald-600">{recentReports.filter((r) => r.lastGeneratedAt && new Date(r.lastGeneratedAt).toDateString() === new Date().toDateString()).length}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Formats</CardTitle></CardHeader>
          <CardContent><div className="text-2xl font-bold">{new Set(recentReports.map((r) => r.format)).size}</div></CardContent>
        </Card>
      </div>

      <div>
        <h2 className="text-lg font-semibold mb-3">Quick Generate</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {QUICK_CARDS.map((qc) => (
            <Card key={qc.type} className="hover:border-emerald-300 transition-colors cursor-pointer" onClick={() => handleQuickGenerate(qc.type)}>
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{qc.icon}</span>
                  <CardTitle className="text-sm">{qc.name}</CardTitle>
                </div>
              </CardHeader>
              <CardContent><p className="text-xs text-muted-foreground">{qc.description}</p></CardContent>
            </Card>
          ))}
        </div>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Recent Reports</CardTitle></CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
          ) : recentReports.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground">No reports yet</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="border-b"><th className="text-left p-3 font-medium">Report</th><th className="text-left p-3 font-medium">Type</th><th className="text-left p-3 font-medium">Format</th><th className="text-left p-3 font-medium">Last Generated</th><th className="text-left p-3 font-medium">Status</th></tr></thead>
                <tbody>
                  {recentReports.map((r) => (
                    <tr key={r.id} className="border-b hover:bg-muted/50">
                      <td className="p-3 font-medium">{r.name}</td>
                      <td className="p-3"><Badge className={TYPE_COLOR[r.type] || ''}>{r.type}</Badge></td>
                      <td className="p-3"><Badge variant="outline" className="uppercase text-xs">{r.format}</Badge></td>
                      <td className="p-3 text-muted-foreground">{r.lastGeneratedAt ? formatDate(r.lastGeneratedAt) : 'Never'}</td>
                      <td className="p-3"><Badge className={r.isActive ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-gray-100 text-gray-700'}>{r.isActive ? 'Active' : 'Inactive'}</Badge></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2"><Clock className="size-5 text-emerald-600" /><CardTitle className="text-base">Scheduled Report Status</CardTitle></div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recentReports.filter((r) => r.schedule && r.schedule !== 'manual').slice(0, 3).map((r) => (
              <div key={r.id} className="flex items-center justify-between p-3 rounded-lg border">
                <div><p className="text-sm font-medium">{r.name}</p><p className="text-xs text-muted-foreground">Frequency: {r.schedule}</p></div>
                <div className="flex items-center gap-2">
                  <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"><CheckCircle2 className="size-3 mr-1" />Active</Badge>
                </div>
              </div>
            )) || <p className="text-sm text-muted-foreground">No scheduled reports</p>}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}


