'use client';

import {
  SlidersHorizontal, BarChart3, Save, Plus, Trash2,
} from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';

const AVAILABLE_METRICS = [
  { group: 'Sales', items: ['Revenue', 'Orders', 'Average Order Value', 'Refunds', 'Discounts'] },
  { group: 'Products', items: ['Top Products', 'Stock Level', 'Category Sales', 'Brand Performance'] },
  { group: 'Customers', items: ['New Customers', 'Retention Rate', 'CLV', 'Churn Rate'] },
  { group: 'Vendors', items: ['Vendor Revenue', 'Commission', 'Payouts', 'Product Count'] },
];

const CHART_TYPES = ['bar', 'line', 'pie', 'table', 'area'];

export function CustomReports() {
  const [selectedMetrics, setSelectedMetrics] = useState<string[]>(['Revenue', 'Orders']);
  const [groupBy, setGroupBy] = useState('day');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [chartType, setChartType] = useState('bar');
  const [reportName, setReportName] = useState('');
  const [filters, setFilters] = useState<Record<string, string>>({});

  function toggleMetric(metric: string) {
    setSelectedMetrics((prev) =>
      prev.includes(metric) ? prev.filter((m) => m !== metric) : [...prev, metric]
    );
  }

  function handleSave() {
    if (!reportName) { toast.error('Please name your report'); return; }
    toast.success('Custom report saved as template');
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Custom Report Builder</CardTitle>
          <CardDescription>Select metrics, configure parameters, and generate custom reports</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label>Report Name</Label>
            <Input value={reportName} onChange={(e) => setReportName(e.target.value)} placeholder="My Custom Report" />
          </div>

          <div className="space-y-2">
            <Label>Select Metrics</Label>
            <div className="space-y-3">
              {AVAILABLE_METRICS.map((group) => (
                <div key={group.group}>
                  <p className="text-sm font-medium text-muted-foreground mb-2">{group.group}</p>
                  <div className="flex flex-wrap gap-2">
                    {group.items.map((metric) => (
                      <Badge
                        key={metric}
                        variant={selectedMetrics.includes(metric) ? 'default' : 'outline'}
                        className={`cursor-pointer transition-colors ${selectedMetrics.includes(metric) ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : 'hover:bg-emerald-50'}`}
                        onClick={() => toggleMetric(metric)}
                      >
                        {metric}
                      </Badge>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Date From</Label>
              <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Date To</Label>
              <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Group By</Label>
              <Select value={groupBy} onValueChange={setGroupBy}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="hour">Hour</SelectItem>
                  <SelectItem value="day">Day</SelectItem>
                  <SelectItem value="week">Week</SelectItem>
                  <SelectItem value="month">Month</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Chart Type</Label>
            <div className="flex flex-wrap gap-2">
              {CHART_TYPES.map((type) => (
                <Badge
                  key={type}
                  variant={chartType === type ? 'default' : 'outline'}
                  className={`cursor-pointer capitalize ${chartType === type ? 'bg-emerald-600 text-white' : ''}`}
                  onClick={() => setChartType(type)}
                >
                  {type}
                </Badge>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Filters</Label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <Select onValueChange={(v) => setFilters({ ...filters, category: v })}>
                <SelectTrigger><SelectValue placeholder="Category" /></SelectTrigger>
                <SelectContent><SelectItem value="all">All Categories</SelectItem><SelectItem value="electronics">Electronics</SelectItem><SelectItem value="fashion">Fashion</SelectItem><SelectItem value="home">Home & Living</SelectItem></SelectContent>
              </Select>
              <Select onValueChange={(v) => setFilters({ ...filters, vendor: v })}>
                <SelectTrigger><SelectValue placeholder="Vendor" /></SelectTrigger>
                <SelectContent><SelectItem value="all">All Vendors</SelectItem><SelectItem value="active">Active</SelectItem><SelectItem value="pending">Pending</SelectItem></SelectContent>
              </Select>
              <Select onValueChange={(v) => setFilters({ ...filters, status: v })}>
                <SelectTrigger><SelectValue placeholder="Status" /></SelectTrigger>
                <SelectContent><SelectItem value="all">All</SelectItem><SelectItem value="completed">Completed</SelectItem><SelectItem value="pending">Pending</SelectItem><SelectItem value="cancelled">Cancelled</SelectItem></SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-3">
        <Button className="bg-emerald-600 hover:bg-emerald-700"><BarChart3 className="size-4 mr-1" /> Generate Report</Button>
        <Button variant="outline" onClick={handleSave}><Save className="size-4 mr-1" /> Save as Template</Button>
      </div>
    </div>
  );
}
