'use client';

import { Plus, Trash2, Save, FileBarChart, Calendar } from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

interface ReportTemplate {
  id: string;
  name: string;
  metrics: string[];
  dimensions: string[];
  filters: string[];
  dateRange: { from: string; to: string };
  createdAt: string;
}

const AVAILABLE_METRICS = ['Revenue', 'Orders', 'AOV', 'Visitors', 'Conversion Rate', 'Bounce Rate', 'Products Sold', 'Returns'];
const AVAILABLE_DIMENSIONS = ['Date', 'Category', 'Product', 'Vendor', 'Payment Method', 'Region', 'Customer Type'];
const AVAILABLE_FILTERS = ['Date Range', 'Category', 'Price Range', 'Stock Status', 'Vendor', 'Status'];

const SAVED_TEMPLATES: ReportTemplate[] = [
  { id: '1', name: 'Monthly Sales Report', metrics: ['Revenue', 'Orders', 'AOV'], dimensions: ['Date', 'Category'], filters: ['Date Range'], dateRange: { from: '2025-01-01', to: '2025-01-31' }, createdAt: '2025-01-15' },
  { id: '2', name: 'Product Performance', metrics: ['Products Sold', 'Revenue', 'Visitors'], dimensions: ['Product', 'Category'], filters: ['Category', 'Stock Status'], dateRange: { from: '2025-01-01', to: '2025-03-31' }, createdAt: '2025-02-01' },
];

// Mock generated report
const MOCK_REPORT_DATA = [
  { dimension: 'Electronics', revenue: 450000, orders: 180, aov: 2500 },
  { dimension: 'Fashion', revenue: 320000, orders: 420, aov: 762 },
  { dimension: 'Home & Living', revenue: 220000, orders: 310, aov: 710 },
  { dimension: 'Beauty', revenue: 150000, orders: 250, aov: 600 },
  { dimension: 'Sports', revenue: 80000, orders: 95, aov: 842 },
];

export default function CustomReports() {
  const [reportName, setReportName] = useState('');
  const [selectedMetrics, setSelectedMetrics] = useState<string[]>([]);
  const [selectedDimensions, setSelectedDimensions] = useState<string[]>([]);
  const [selectedFilters, setSelectedFilters] = useState<string[]>([]);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [generatedReport, setGeneratedReport] = useState(false);
  const [templates, setTemplates] = useState<ReportTemplate[]>(SAVED_TEMPLATES);

  const toggleItem = (list: string[], item: string, setter: (v: string[]) => void) => {
    setter(list.includes(item) ? list.filter(i => i !== item) : [...list, item]);
  };

  const handleGenerate = () => {
    if (selectedMetrics.length === 0) {
      toast.error('Please select at least one metric');
      return;
    }
    setGeneratedReport(true);
    toast.success('Report generated successfully');
  };

  const handleSave = () => {
    if (!reportName) {
      toast.error('Please enter a report name');
      return;
    }
    const newTemplate: ReportTemplate = {
      id: Date.now().toString(),
      name: reportName,
      metrics: selectedMetrics,
      dimensions: selectedDimensions,
      filters: selectedFilters,
      dateRange: { from: dateFrom || '2025-01-01', to: dateTo || '2025-12-31' },
      createdAt: new Date().toISOString().split('T')[0],
    };
    setTemplates([...templates, newTemplate]);
    toast.success('Report template saved');
  };

  const handleDeleteTemplate = (id: string) => {
    setTemplates(templates.filter(t => t.id !== id));
    toast.success('Template deleted');
  };

  return (
    <div className="space-y-6">
      {/* Report Builder */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Custom Report Builder</CardTitle>
          <CardDescription>Build custom reports with your choice of metrics and dimensions</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Report Name</Label>
            <Input placeholder="Enter report name..." value={reportName} onChange={(e) => setReportName(e.target.value)} />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Metrics</Label>
              <div className="flex flex-wrap gap-2">
                {AVAILABLE_METRICS.map((m) => (
                  <Badge
                    key={m}
                    variant={selectedMetrics.includes(m) ? 'default' : 'outline'}
                    className="cursor-pointer"
                    onClick={() => toggleItem(selectedMetrics, m, setSelectedMetrics)}
                  >
                    {m}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Dimensions</Label>
              <div className="flex flex-wrap gap-2">
                {AVAILABLE_DIMENSIONS.map((d) => (
                  <Badge
                    key={d}
                    variant={selectedDimensions.includes(d) ? 'default' : 'outline'}
                    className="cursor-pointer"
                    onClick={() => toggleItem(selectedDimensions, d, setSelectedDimensions)}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Filters</Label>
              <div className="flex flex-wrap gap-2">
                {AVAILABLE_FILTERS.map((f) => (
                  <Badge
                    key={f}
                    variant={selectedFilters.includes(f) ? 'default' : 'outline'}
                    className="cursor-pointer"
                    onClick={() => toggleItem(selectedFilters, f, setSelectedFilters)}
                  >
                    {f}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Date Range</Label>
              <div className="flex gap-2">
                <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="flex-1" />
                <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="flex-1" />
              </div>
            </div>
          </div>

          <div className="flex gap-2">
            <Button onClick={handleGenerate} className="bg-emerald-600 hover:bg-emerald-700">
              <FileBarChart className="h-4 w-4 mr-2" />
              Generate Report
            </Button>
            <Button variant="outline" onClick={handleSave}>
              <Save className="h-4 w-4 mr-2" />
              Save Template
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Generated Report */}
      {generatedReport && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Generated Report</CardTitle>
            <CardDescription>Showing results for selected metrics and dimensions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Category</TableHead>
                    {selectedMetrics.includes('Revenue') && <TableHead className="text-right">Revenue</TableHead>}
                    {selectedMetrics.includes('Orders') && <TableHead className="text-right">Orders</TableHead>}
                    {selectedMetrics.includes('AOV') && <TableHead className="text-right">AOV</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {MOCK_REPORT_DATA.map((row) => (
                    <TableRow key={row.dimension}>
                      <TableCell className="font-medium">{row.dimension}</TableCell>
                      {selectedMetrics.includes('Revenue') && <TableCell className="text-right">৳{row.revenue.toLocaleString()}</TableCell>}
                      {selectedMetrics.includes('Orders') && <TableCell className="text-right">{row.orders}</TableCell>}
                      {selectedMetrics.includes('AOV') && <TableCell className="text-right">৳{row.aov.toLocaleString()}</TableCell>}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Saved Templates */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Saved Report Templates</CardTitle>
          <CardDescription>Quick access to your saved report configurations</CardDescription>
        </CardHeader>
        <CardContent>
          {templates.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">No saved templates yet</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Template Name</TableHead>
                    <TableHead>Metrics</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead className="w-[80px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {templates.map((t) => (
                    <TableRow key={t.id}>
                      <TableCell className="font-medium">{t.name}</TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {t.metrics.map(m => <Badge key={m} variant="secondary" className="text-xs">{m}</Badge>)}
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{t.createdAt}</TableCell>
                      <TableCell>
                        <Button variant="ghost" size="icon" onClick={() => handleDeleteTemplate(t.id)}>
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
