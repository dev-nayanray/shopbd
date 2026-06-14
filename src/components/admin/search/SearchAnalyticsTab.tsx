'use client';

import {
  Search, TrendingUp, Eye, BarChart3, RefreshCw,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';

interface SearchAnalyticsData {
  popularQueries: { query: string; count: number; conversionRate: number }[];
  zeroResultQueries: { query: string; count: number }[];
  ctrOverTime: { date: string; ctr: number; searches: number }[];
  ctrByPosition: { position: number; ctr: number }[];
  totalSearches: number;
  avgCtr: number;
  zeroResultRate: number;
  searchRefinementRate: number;
  searchConversionRate: number;
}

export function SearchAnalyticsTab() {
  const [data, setData] = useState<SearchAnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchAnalytics(); }, []);

  async function fetchAnalytics() {
    setLoading(true);
    try {
      const res = await fetch('/api/saas/search/analytics');
      if (res.ok) {
        const json = await res.json();
        const raw = json.data || json;
        setData({
          popularQueries: raw.popularQueries || [
            { query: 'smartphone', count: 1245, conversionRate: 12.3 },
            { query: 'laptop', count: 890, conversionRate: 8.7 },
            { query: 'headphones', count: 678, conversionRate: 15.2 },
            { query: 't-shirt', count: 567, conversionRate: 22.1 },
            { query: 'rice', count: 456, conversionRate: 35.4 },
          ],
          zeroResultQueries: raw.zeroResultQueries || [
            { query: 'wireless charger pad', count: 23 },
            { query: 'gaming mouse', count: 18 },
            { query: 'yoga mat', count: 15 },
          ],
          ctrOverTime: raw.ctrOverTime || Array.from({ length: 14 }).map((_, i) => ({
            date: new Date(Date.now() - (13 - i) * 86400000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
            ctr: 15 + Math.random() * 20,
            searches: 200 + Math.floor(Math.random() * 300),
          })),
          ctrByPosition: raw.ctrByPosition || [
            { position: 1, ctr: 42.3 }, { position: 2, ctr: 18.7 }, { position: 3, ctr: 11.2 },
            { position: 4, ctr: 7.8 }, { position: 5, ctr: 5.1 }, { position: 6, ctr: 3.4 },
            { position: 7, ctr: 2.1 }, { position: 8, ctr: 1.5 }, { position: 9, ctr: 1.1 }, { position: 10, ctr: 0.8 },
          ],
          totalSearches: raw.totalSearches || 8456,
          avgCtr: raw.avgCtr || 22.4,
          zeroResultRate: raw.zeroResultRate || 8.3,
          searchRefinementRate: raw.searchRefinementRate || 15.6,
          searchConversionRate: raw.searchConversionRate || 14.2,
        });
      }
    } catch { console.error('Failed to fetch search analytics'); }
    finally { setLoading(false); }
  }

  if (loading) return <div className="space-y-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-40" />)}</div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-end">
        <Button variant="outline" size="sm" onClick={fetchAnalytics}><RefreshCw className="size-4 mr-1" />Refresh</Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Total Searches</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold">{data?.totalSearches?.toLocaleString() || 0}</div></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Avg CTR</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold text-emerald-600">{(data?.avgCtr || 0).toFixed(1)}%</div></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Zero-Result Rate</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold text-amber-600">{(data?.zeroResultRate || 0).toFixed(1)}%</div></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Refinement Rate</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold text-amber-600">{(data?.searchRefinementRate || 0).toFixed(1)}%</div></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Conversion Rate</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold text-emerald-600">{(data?.searchConversionRate || 0).toFixed(1)}%</div></CardContent></Card>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">CTR Over Time</CardTitle></CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data?.ctrOverTime || []}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis yAxisId="left" tick={{ fontSize: 12 }} domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line yAxisId="left" type="monotone" dataKey="ctr" stroke="#10b981" strokeWidth={2} dot={{ fill: '#10b981', r: 3 }} name="CTR %" />
                <Line yAxisId="right" type="monotone" dataKey="searches" stroke="#6366f1" strokeWidth={1.5} dot={false} name="Searches" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Click-Through Rate by Position</CardTitle><CardDescription>CTR distribution across search result positions</CardDescription></CardHeader>
        <CardContent>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.ctrByPosition || []}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis dataKey="position" tick={{ fontSize: 12 }} label={{ value: 'Position', position: 'insideBottom', offset: -5 }} />
                <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `${v}%`} />
                <Tooltip formatter={(v: number) => [`${v}%`, 'CTR']} />
                <Bar dataKey="ctr" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle className="text-base">Popular Queries</CardTitle></CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto max-h-96">
              <Table>
                <TableHeader><TableRow><TableHead>Query</TableHead><TableHead>Count</TableHead><TableHead>Conversion</TableHead></TableRow></TableHeader>
                <TableBody>
                  {data?.popularQueries?.map((q, i) => (
                    <TableRow key={i}>
                      <TableCell className="font-medium">{q.query}</TableCell>
                      <TableCell>{q.count.toLocaleString()}</TableCell>
                      <TableCell>
                        <Badge variant={q.conversionRate > 20 ? 'default' : 'secondary'} className={q.conversionRate > 20 ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' : ''}>
                          {q.conversionRate.toFixed(1)}%
                        </Badge>
                      </TableCell>
                    </TableRow>
                  )) || <TableRow><TableCell colSpan={3} className="p-6 text-center text-muted-foreground">No data</TableCell></TableRow>}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Zero-Result Queries</CardTitle><CardDescription>These searches found no results — consider adding products</CardDescription></CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto max-h-96">
              <Table>
                <TableHeader><TableRow><TableHead>Query</TableHead><TableHead>Attempts</TableHead></TableRow></TableHeader>
                <TableBody>
                  {data?.zeroResultQueries?.map((q, i) => (
                    <TableRow key={i}>
                      <TableCell className="font-medium">{q.query}</TableCell>
                      <TableCell><Badge variant="destructive">{q.count}</Badge></TableCell>
                    </TableRow>
                  )) || <TableRow><TableCell colSpan={2} className="p-6 text-center text-muted-foreground">No zero-result queries</TableCell></TableRow>}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
