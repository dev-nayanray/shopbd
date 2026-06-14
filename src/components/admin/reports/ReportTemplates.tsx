'use client';

import {
  FileBarChart, Download, Eye, Plus, RefreshCw,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { formatDate } from '@/lib/utils-ecommerce';
import type { ReportItem } from './types';

const TEMPLATES = [
  { type: 'sales', name: 'Sales Report', description: 'Revenue, orders, and sales performance metrics', icon: '📊' },
  { type: 'inventory', name: 'Inventory Report', description: 'Stock levels, turnover, and low-stock alerts', icon: '📦' },
  { type: 'customer', name: 'Customer Report', description: 'Customer acquisition, retention, and lifetime value', icon: '👥' },
  { type: 'vendor', name: 'Vendor Report', description: 'Vendor performance, commissions, and payouts', icon: '🏪' },
  { type: 'financial', name: 'Financial Report', description: 'Revenue, expenses, profit margins, and cash flow', icon: '💰' },
];

const TYPE_COLOR: Record<string, string> = {
  sales: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
  inventory: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
  customer: 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300',
  vendor: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
  financial: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300',
};

export function ReportTemplates() {
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewTemplate, setPreviewTemplate] = useState<typeof TEMPLATES[0] | null>(null);
  const [form, setForm] = useState({
    name: '', type: 'sales', format: 'csv', schedule: 'manual',
    recipients: '', description: '', dateFrom: '', dateTo: '',
  });

  useEffect(() => { fetchReports(); }, []);

  async function fetchReports() {
    setLoading(true);
    try {
      const res = await fetch('/api/saas/reports?page=1&limit=50');
      if (res.ok) { const json = await res.json(); setReports(json.data || []); }
    } catch { console.error('Failed to fetch reports'); }
    finally { setLoading(false); }
  }

  async function handleCreate() {
    if (!form.name) { toast.error('Report name is required'); return; }
    try {
      const res = await fetch('/api/saas/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name, type: form.type, format: form.format, schedule: form.schedule,
          recipients: form.recipients.split(',').map((r) => r.trim()).filter(Boolean),
          parameters: JSON.stringify({ dateFrom: form.dateFrom, dateTo: form.dateTo, description: form.description }),
        }),
      });
      if (res.ok) { toast.success('Report created'); setCreateOpen(false); fetchReports(); setForm({ name: '', type: 'sales', format: 'csv', schedule: 'manual', recipients: '', description: '', dateFrom: '', dateTo: '' }); }
      else { const j = await res.json(); toast.error(j.error || 'Failed'); }
    } catch { toast.error('Failed to create report'); }
  }

  async function handleGenerate(id: string) {
    try {
      const res = await fetch(`/api/saas/reports/${id}`, { method: 'GET' });
      if (res.ok) { toast.success('Report generated successfully'); fetchReports(); }
      else { toast.error('Failed to generate report'); }
    } catch { toast.error('Failed to generate report'); }
  }

  function handleDownload(id: string) {
    window.open(`/api/saas/reports/${id}?download=true`, '_blank');
    toast.success('Download started');
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {TEMPLATES.map((tmpl) => (
          <Card key={tmpl.type} className="hover:border-emerald-300 transition-colors cursor-pointer" onClick={() => { setPreviewTemplate(tmpl); setPreviewOpen(true); }}>
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <span className="text-2xl">{tmpl.icon}</span>
                <CardTitle className="text-sm">{tmpl.name}</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">{tmpl.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div><CardTitle className="text-base">Generated Reports</CardTitle><CardDescription>All previously generated reports</CardDescription></div>
            <Button onClick={() => setCreateOpen(true)} className="bg-emerald-600 hover:bg-emerald-700"><Plus className="size-4 mr-1" /> Create Report</Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-3">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-12 bg-muted animate-pulse rounded" />)}</div>
          ) : reports.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground">No reports created yet. Choose a template above to get started.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="border-b"><th className="text-left p-3 font-medium">Report</th><th className="text-left p-3 font-medium">Type</th><th className="text-left p-3 font-medium">Format</th><th className="text-left p-3 font-medium">Last Generated</th><th className="text-left p-3 font-medium">Actions</th></tr></thead>
                <tbody>
                  {reports.map((r) => (
                    <tr key={r.id} className="border-b hover:bg-muted/50">
                      <td className="p-3 font-medium">{r.name}</td>
                      <td className="p-3"><Badge className={TYPE_COLOR[r.type] || ''}>{r.type}</Badge></td>
                      <td className="p-3"><Badge variant="outline" className="uppercase text-xs">{r.format}</Badge></td>
                      <td className="p-3 text-muted-foreground">{r.lastGeneratedAt ? formatDate(r.lastGeneratedAt) : 'Never'}</td>
                      <td className="p-3">
                        <div className="flex gap-1">
                          <Button variant="ghost" size="icon" className="size-8" onClick={() => handleGenerate(r.id)} title="Generate"><RefreshCw className="size-4" /></Button>
                          <Button variant="ghost" size="icon" className="size-8" onClick={() => handleDownload(r.id)} title="Download"><Download className="size-4" /></Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Preview Template Dialog */}
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader><DialogTitle>{previewTemplate?.icon} {previewTemplate?.name}</DialogTitle><DialogDescription>{previewTemplate?.description}</DialogDescription></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Date From</Label><Input type="date" value={form.dateFrom} onChange={(e) => setForm({ ...form, dateFrom: e.target.value })} /></div>
              <div className="space-y-2"><Label>Date To</Label><Input type="date" value={form.dateTo} onChange={(e) => setForm({ ...form, dateTo: e.target.value })} /></div>
            </div>
            <div className="space-y-2"><Label>Format</Label>
              <Select value={form.format} onValueChange={(v) => setForm({ ...form, format: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="csv">CSV</SelectItem>
                  <SelectItem value="xlsx">Excel</SelectItem>
                  <SelectItem value="pdf">PDF</SelectItem>
                  <SelectItem value="json">JSON</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setPreviewOpen(false)}>Cancel</Button>
            <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => { setForm({ ...form, name: previewTemplate?.name || '', type: previewTemplate?.type || 'sales' }); setPreviewOpen(false); setCreateOpen(true); }}>
              Generate Report
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Create Report Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-[550px]">
          <DialogHeader><DialogTitle>Create Report</DialogTitle><DialogDescription>Configure a new report with schedule and recipients</DialogDescription></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2"><Label>Report Name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Monthly Sales Summary" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Report Type</Label>
                <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{TEMPLATES.map((t) => <SelectItem key={t.type} value={t.type}>{t.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2"><Label>Format</Label>
                <Select value={form.format} onValueChange={(v) => setForm({ ...form, format: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="csv">CSV</SelectItem><SelectItem value="xlsx">Excel</SelectItem><SelectItem value="pdf">PDF</SelectItem><SelectItem value="json">JSON</SelectItem></SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Date From</Label><Input type="date" value={form.dateFrom} onChange={(e) => setForm({ ...form, dateFrom: e.target.value })} /></div>
              <div className="space-y-2"><Label>Date To</Label><Input type="date" value={form.dateTo} onChange={(e) => setForm({ ...form, dateTo: e.target.value })} /></div>
            </div>
            <div className="space-y-2"><Label>Schedule</Label>
              <Select value={form.schedule} onValueChange={(v) => setForm({ ...form, schedule: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="manual">Manual</SelectItem><SelectItem value="daily">Daily</SelectItem><SelectItem value="weekly">Weekly</SelectItem><SelectItem value="monthly">Monthly</SelectItem></SelectContent>
              </Select>
            </div>
            <div className="space-y-2"><Label>Recipients (comma-separated emails)</Label><Input value={form.recipients} onChange={(e) => setForm({ ...form, recipients: e.target.value })} placeholder="admin@shopbd.com, manager@shopbd.com" /></div>
            <div className="space-y-2"><Label>Description</Label><Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Optional report description" className="min-h-[80px]" /></div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleCreate}>Create Report</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
