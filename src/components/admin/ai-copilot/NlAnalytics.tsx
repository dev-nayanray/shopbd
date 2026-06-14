'use client';

import {
  Search,
  Sparkles,
  BarChart as BarChartIcon,
  Table2,
  Save,
  Clock,
  Loader2,
} from 'lucide-react';
import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

interface SavedQuery {
  id: string;
  query: string;
  type: 'chart' | 'table';
  createdAt: string;
}

const demoSavedQueries: SavedQuery[] = [
  { id: '1', query: 'Revenue by category last 30 days', type: 'chart', createdAt: new Date().toISOString() },
  { id: '2', query: 'Top 10 products by sales', type: 'table', createdAt: new Date().toISOString() },
];

const demoChartData = [
  { name: 'Electronics', revenue: 42500 },
  { name: 'Fashion', revenue: 31200 },
  { name: 'Home', revenue: 28800 },
  { name: 'Beauty', revenue: 19500 },
  { name: 'Sports', revenue: 15200 },
];

const demoTableData = [
  { product: 'Wireless Headphones', sales: 342, revenue: '৳5,12,000' },
  { product: 'Smart Watch Pro', sales: 218, revenue: '৳4,36,000' },
  { product: 'USB-C Hub', sales: 567, revenue: '৳2,83,500' },
  { product: 'Laptop Stand', sales: 189, revenue: '৳1,89,000' },
  { product: 'Mechanical Keyboard', sales: 156, revenue: '৳2,34,000' },
];

export function NlAnalytics() {
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<'chart' | 'table' | null>(null);
  const [savedQueries, setSavedQueries] = useState<SavedQuery[]>(demoSavedQueries);

  const handleSubmit = async () => {
    if (!query.trim()) return;
    setIsLoading(true);
    setResult(null);

    // Simulate AI processing
    await new Promise(resolve => setTimeout(resolve, 1500));

    const q = query.toLowerCase();
    if (q.includes('chart') || q.includes('trend') || q.includes('revenue') || q.includes('compare')) {
      setResult('chart');
    } else {
      setResult('table');
    }
    setIsLoading(false);
  };

  const handleSaveQuery = () => {
    if (!query.trim()) return;
    setSavedQueries(prev => [
      { id: Date.now().toString(), query, type: result || 'table', createdAt: new Date().toISOString() },
      ...prev,
    ]);
    toast.success('Query saved');
  };

  return (
    <div className="space-y-6">
      {/* Query Input */}
      <Card>
        <CardContent className="p-4">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') handleSubmit(); }}
                placeholder="Ask a question about your data... (e.g., 'Show revenue by category' or 'Top products by sales')"
                className="pl-9"
              />
            </div>
            <Button onClick={handleSubmit} disabled={isLoading || !query.trim()}>
              {isLoading ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
            </Button>
          </div>

          {/* Quick queries */}
          <div className="flex flex-wrap gap-2 mt-3">
            {[
              'Revenue by category last 30 days',
              'Top 10 products by sales',
              'Customer acquisition trend',
              'Average order value by month',
            ].map((q, i) => (
              <button
                key={i}
                onClick={() => setQuery(q)}
                className="text-xs px-3 py-1.5 rounded-full border hover:bg-muted transition-colors"
              >
                {q}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Result */}
      {isLoading && (
        <Card>
          <CardContent className="p-8 text-center">
            <Loader2 className="size-8 animate-spin mx-auto mb-3 text-emerald-600" />
            <p className="text-sm text-muted-foreground">Analyzing your query and generating results...</p>
          </CardContent>
        </Card>
      )}

      {!isLoading && result === 'chart' && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm flex items-center gap-2">
                <BarChartIcon className="size-4 text-emerald-600" />
                {query}
              </CardTitle>
              <div className="flex items-center gap-1">
                <Button variant="outline" size="sm" onClick={handleSaveQuery}>
                  <Save className="size-3 mr-1" /> Save
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={demoChartData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="name" className="text-xs" />
                  <YAxis className="text-xs" />
                  <Tooltip />
                  <Bar dataKey="revenue" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}

      {!isLoading && result === 'table' && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm flex items-center gap-2">
                <Table2 className="size-4 text-emerald-600" />
                {query}
              </CardTitle>
              <Button variant="outline" size="sm" onClick={handleSaveQuery}>
                <Save className="size-3 mr-1" /> Save
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="border rounded-lg overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="text-left p-3 font-medium">Product</th>
                    <th className="text-right p-3 font-medium">Sales</th>
                    <th className="text-right p-3 font-medium">Revenue</th>
                  </tr>
                </thead>
                <tbody>
                  {demoTableData.map((row, i) => (
                    <tr key={i} className="border-t">
                      <td className="p-3">{row.product}</td>
                      <td className="p-3 text-right">{row.sales}</td>
                      <td className="p-3 text-right font-medium">{row.revenue}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Saved Queries */}
      <div>
        <h3 className="text-sm font-medium text-muted-foreground mb-2 flex items-center gap-2">
          <Clock className="size-4" /> Saved Queries
        </h3>
        <div className="space-y-2">
          {savedQueries.map((sq) => (
            <div key={sq.id} className="flex items-center gap-3 p-3 rounded-lg border hover:bg-muted/50 transition-colors cursor-pointer" onClick={() => { setQuery(sq.query); }}>
              <div className="p-1.5 rounded bg-muted">
                {sq.type === 'chart' ? <BarChart className="size-3.5" /> : <Table2 className="size-3.5" />}
              </div>
              <span className="text-sm flex-1">{sq.query}</span>
              <Badge variant="outline" className="text-[10px]">{sq.type}</Badge>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
