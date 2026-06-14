'use client';

import { Cookie as CookieIcon, Eye, ToggleLeft } from 'lucide-react';
import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import type { CookieCategory, ConsentLogEntry } from './types';

const DEMO_CATEGORIES: CookieCategory[] = [
  { id: 'cc1', name: 'Essential', description: 'Required for site functionality', required: true, enabled: true, cookies: 8 },
  { id: 'cc2', name: 'Analytics', description: 'Usage and performance tracking', required: false, enabled: true, cookies: 12 },
  { id: 'cc3', name: 'Marketing', description: 'Targeted advertising and campaigns', required: false, enabled: false, cookies: 15 },
  { id: 'cc4', name: 'Functional', description: 'Preferences and personalization', required: false, enabled: true, cookies: 6 },
];

const DEMO_LOG: ConsentLogEntry[] = [
  { id: 'cl1', ip: '192.168.1.***', timestamp: '2025-03-01 14:32:01', accepted: true, categories: ['Essential', 'Analytics'], userAgent: 'Chrome/120' },
  { id: 'cl2', ip: '10.0.0.***', timestamp: '2025-03-01 14:28:45', accepted: true, categories: ['Essential'], userAgent: 'Safari/17' },
  { id: 'cl3', ip: '172.16.0.***', timestamp: '2025-03-01 14:15:22', accepted: false, categories: [], userAgent: 'Firefox/122' },
  { id: 'cl4', ip: '192.168.2.***', timestamp: '2025-03-01 13:55:18', accepted: true, categories: ['Essential', 'Analytics', 'Marketing'], userAgent: 'Chrome/120' },
  { id: 'cl5', ip: '10.1.1.***', timestamp: '2025-03-01 13:40:09', accepted: true, categories: ['Essential', 'Functional'], userAgent: 'Edge/121' },
];

export function CookieTab() {
  const [categories, setCategories] = useState<CookieCategory[]>(DEMO_CATEGORIES);
  const [bannerEnabled, setBannerEnabled] = useState(true);
  const [log] = useState<ConsentLogEntry[]>(DEMO_LOG);

  function toggleCategory(id: string) {
    setCategories((prev) => prev.map((c) => c.id === id && !c.required ? { ...c, enabled: !c.enabled } : c));
  }

  const acceptRate = log.length > 0 ? Math.round((log.filter((l) => l.accepted).length / log.length) * 100) : 0;

  return (
    <div className="space-y-4">
      {/* Banner Settings */}
      <Card>
        <CardHeader><CardTitle className="text-base flex items-center gap-2"><CookieIcon className="size-4" />Banner Settings</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between">
            <div><div className="font-medium">Cookie Banner</div><div className="text-xs text-muted-foreground">Show consent banner to visitors</div></div>
            <Switch checked={bannerEnabled} onCheckedChange={setBannerEnabled} />
          </div>
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="text-center p-3 bg-muted/50 rounded-lg"><div className="text-2xl font-bold">{acceptRate}%</div><div className="text-xs text-muted-foreground">Accept Rate</div></div>
            <div className="text-center p-3 bg-muted/50 rounded-lg"><div className="text-2xl font-bold">{log.length}</div><div className="text-xs text-muted-foreground">Total Interactions</div></div>
          </div>
        </CardContent>
      </Card>

      {/* Cookie Categories */}
      <Card>
        <CardHeader><CardTitle className="text-base">Cookie Categories</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {categories.map((cat) => (
            <div key={cat.id} className="flex items-center justify-between p-3 border rounded-lg">
              <div>
                <div className="font-medium flex items-center gap-2">
                  {cat.name}
                  {cat.required && <Badge variant="outline" className="text-[10px]">Required</Badge>}
                </div>
                <div className="text-xs text-muted-foreground">{cat.description}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{cat.cookies} cookies</div>
              </div>
              <Switch checked={cat.enabled} onCheckedChange={() => toggleCategory(cat.id)} disabled={cat.required} />
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Consent Log */}
      <Card>
        <CardHeader><CardTitle className="text-base flex items-center gap-2"><Eye className="size-4" />Recent Consent Log</CardTitle></CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow><TableHead>Time</TableHead><TableHead>IP</TableHead><TableHead>Result</TableHead><TableHead className="hidden md:table-cell">Categories</TableHead></TableRow></TableHeader>
            <TableBody>
              {log.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell className="text-xs">{entry.timestamp}</TableCell>
                  <TableCell className="font-mono text-xs">{entry.ip}</TableCell>
                  <TableCell><Badge className={entry.accepted ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300' : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'}>{entry.accepted ? 'Accepted' : 'Rejected'}</Badge></TableCell>
                  <TableCell className="hidden md:table-cell text-xs">{entry.categories.join(', ') || '—'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

export default CookieTab;
