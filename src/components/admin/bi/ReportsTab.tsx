'use client';

import {
  FileBarChart,
  Plus,
  Download,
  Send,
  Clock,
  CheckCircle2,
  MoreHorizontal,
} from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';

interface BiReport {
  id: string;
  name: string;
  type: string;
  schedule: string | null;
  lastGenerated: string | null;
  format: string;
  status: string;
}

// Demo data for reports
const demoReports: BiReport[] = [
  { id: '1', name: 'Monthly Sales Report', type: 'sales', schedule: '0 1 1 * *', lastGenerated: '2026-06-01T01:00:00Z', format: 'pdf', status: 'scheduled' },
  { id: '2', name: 'Weekly Inventory Summary', type: 'inventory', schedule: '0 9 * * 1', lastGenerated: '2026-06-09T09:00:00Z', format: 'excel', status: 'scheduled' },
  { id: '3', name: 'Customer Churn Analysis', type: 'customer', schedule: null, lastGenerated: '2026-06-10T14:30:00Z', format: 'pdf', status: 'completed' },
  { id: '4', name: 'Revenue by Category', type: 'finance', schedule: '0 0 1 */3 *', lastGenerated: '2026-04-01T00:00:00Z', format: 'csv', status: 'scheduled' },
  { id: '5', name: 'Product Performance Q1', type: 'sales', schedule: null, lastGenerated: '2026-03-31T23:59:00Z', format: 'pdf', status: 'completed' },
  { id: '6', name: 'Marketing Campaign ROI', type: 'marketing', schedule: '0 2 * * 1', lastGenerated: '2026-06-08T02:00:00Z', format: 'pdf', status: 'scheduled' },
];

const reportTypeColors: Record<string, string> = {
  sales: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300',
  inventory: 'bg-sky-100 text-sky-700 dark:bg-sky-950/30 dark:text-sky-300',
  customer: 'bg-rose-100 text-rose-700 dark:bg-rose-950/30 dark:text-rose-300',
  finance: 'bg-amber-100 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300',
  marketing: 'bg-purple-100 text-purple-700 dark:bg-purple-950/30 dark:text-purple-300',
};

const formatLabels: Record<string, string> = {
  pdf: 'PDF',
  excel: 'Excel',
  csv: 'CSV',
};

export function ReportsTab() {
  const [reports] = useState<BiReport[]>(demoReports);
  const [showDialog, setShowDialog] = useState(false);
  const [formData, setFormData] = useState<Record<string, string>>({});

  const handleGenerate = (report: BiReport) => {
    toast.success(`Generating "${report.name}"...`);
  };

  const handleExport = (report: BiReport, format: string) => {
    toast.success(`Exporting "${report.name}" as ${format.toUpperCase()}...`);
  };

  const handleCreate = () => {
    toast.success('Report scheduled');
    setShowDialog(false);
    setFormData({});
  };

  return (
    <div className="space-y-4">
      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">Total Reports</div><div className="text-2xl font-bold">{reports.length}</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">Scheduled</div><div className="text-2xl font-bold text-emerald-600">{reports.filter(r => r.status === 'scheduled').length}</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">Completed</div><div className="text-2xl font-bold">{reports.filter(r => r.status === 'completed').length}</div></CardContent></Card>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end">
        <Button onClick={() => { setFormData({}); setShowDialog(true); }}>
          <Plus className="size-4 mr-1" /> Schedule Report
        </Button>
      </div>

      {/* Reports Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Report Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead className="hidden sm:table-cell">Schedule</TableHead>
                <TableHead className="hidden md:table-cell">Last Generated</TableHead>
                <TableHead>Format</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {reports.map((report) => (
                <TableRow key={report.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <FileBarChart className="size-4 text-emerald-600 shrink-0" />
                      <span className="font-medium">{report.name}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={`text-[10px] ${reportTypeColors[report.type] || reportTypeColors.sales}`}>
                      {report.type}
                    </Badge>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    {report.schedule ? (
                      <Badge variant="outline" className="text-[10px] font-mono">{report.schedule}</Badge>
                    ) : (
                      <span className="text-sm text-muted-foreground">One-time</span>
                    )}
                  </TableCell>
                  <TableCell className="hidden md:table-cell text-sm text-muted-foreground">
                    {report.lastGenerated ? new Date(report.lastGenerated).toLocaleDateString() : '—'}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="text-[10px]">{formatLabels[report.format] || report.format}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge className={`text-[10px] ${report.status === 'scheduled' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300' : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'}`}>
                      {report.status === 'scheduled' ? <Clock className="size-3 mr-1" /> : <CheckCircle2 className="size-3 mr-1" />}
                      {report.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="sm" onClick={() => handleGenerate(report)}>
                        <Send className="size-4" />
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm"><MoreHorizontal className="size-4" /></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleExport(report, 'pdf')}>
                            <Download className="size-4 mr-2" /> Export PDF
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleExport(report, 'csv')}>
                            <Download className="size-4 mr-2" /> Export CSV
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleExport(report, 'excel')}>
                            <Download className="size-4 mr-2" /> Export Excel
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Schedule Report Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Schedule Report</DialogTitle>
            <DialogDescription>Configure a new BI report</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Report Name</Label>
              <Input value={formData.name || ''} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="Monthly Sales Report" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Type</Label>
                <Select value={formData.type || 'sales'} onValueChange={(v) => setFormData({ ...formData, type: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sales">Sales</SelectItem>
                    <SelectItem value="inventory">Inventory</SelectItem>
                    <SelectItem value="customer">Customer</SelectItem>
                    <SelectItem value="finance">Finance</SelectItem>
                    <SelectItem value="marketing">Marketing</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Format</Label>
                <Select value={formData.format || 'pdf'} onValueChange={(v) => setFormData({ ...formData, format: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pdf">PDF</SelectItem>
                    <SelectItem value="excel">Excel</SelectItem>
                    <SelectItem value="csv">CSV</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label>Schedule (Cron)</Label>
              <Input value={formData.schedule || ''} onChange={(e) => setFormData({ ...formData, schedule: e.target.value })} placeholder="0 1 1 * * (optional)" />
              <p className="text-xs text-muted-foreground mt-1">Leave empty for one-time generation</p>
            </div>
            <div>
              <Label>Distribute To (Email)</Label>
              <Input value={formData.emails || ''} onChange={(e) => setFormData({ ...formData, emails: e.target.value })} placeholder="admin@shopbd.com, team@shopbd.com" />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowDialog(false)}>Cancel</Button>
              <Button onClick={handleCreate} disabled={!formData.name}>
                <Send className="size-4 mr-1" /> Schedule
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
