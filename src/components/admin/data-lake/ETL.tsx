'use client';

import { ArrowRightLeft, Play, Plus, AlertTriangle } from 'lucide-react';
import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PIPELINE_STATUS_COLORS } from './types';
import type { EtlPipeline } from './types';

const MOCK_PIPELINES: EtlPipeline[] = [
  { id: '1', name: 'Orders Sync', source: 'PostgreSQL', destination: 'Data Lake', schedule: 'Every 5 min', status: 'running', throughput: '1.2K rows/min', lastRun: '2 min ago', errors: 0 },
  { id: '2', name: 'Product Catalog ETL', source: 'MongoDB', destination: 'Warehouse', schedule: 'Hourly', status: 'running', throughput: '450 rows/min', lastRun: '23 min ago', errors: 0 },
  { id: '3', name: 'Customer Events', source: 'Event Stream', destination: 'CDP', schedule: 'Real-time', status: 'running', throughput: '3.5K events/min', lastRun: 'Just now', errors: 0 },
  { id: '4', name: 'Analytics Aggregation', source: 'Warehouse', destination: 'Reports', schedule: 'Daily', status: 'scheduled', throughput: '-', lastRun: '12 hours ago', errors: 0 },
  { id: '5', name: 'Search Index Sync', source: 'Products DB', destination: 'Elasticsearch', schedule: 'Every 10 min', status: 'error', throughput: '0', lastRun: '1 hour ago', errors: 3 },
];

export function ETL() {
  const [pipelines] = useState<EtlPipeline[]>(MOCK_PIPELINES);

  const running = pipelines.filter(p => p.status === 'running').length;
  const errorCount = pipelines.filter(p => p.status === 'error').length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">ETL Pipelines</h3>
        <Button size="sm"><Plus className="mr-1 size-3.5" />New Pipeline</Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Pipelines', value: pipelines.length, color: 'text-emerald-600' },
          { label: 'Running', value: running, color: 'text-blue-600' },
          { label: 'Scheduled', value: pipelines.filter(p => p.status === 'scheduled').length, color: 'text-amber-600' },
          { label: 'Errors', value: errorCount, color: 'text-red-600' },
        ].map(s => <Card key={s.label}><CardContent className="p-4"><p className={`text-2xl font-bold ${s.color}`}>{s.value}</p><p className="text-xs text-muted-foreground">{s.label}</p></CardContent></Card>)}
      </div>

      <div className="grid gap-4">
        {pipelines.map(pipeline => (
          <Card key={pipeline.id}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-semibold">{pipeline.name}</h4>
                    <Badge className={PIPELINE_STATUS_COLORS[pipeline.status] || ''}>{pipeline.status}</Badge>
                    {pipeline.errors > 0 && (
                      <Badge variant="destructive" className="gap-1"><AlertTriangle className="size-3" />{pipeline.errors} errors</Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <span>{pipeline.source}</span>
                    <ArrowRightLeft className="size-3" />
                    <span>{pipeline.destination}</span>
                  </div>
                  <div className="flex gap-4 mt-1 text-xs text-muted-foreground">
                    <span>Schedule: {pipeline.schedule}</span>
                    <span>Throughput: {pipeline.throughput}</span>
                    <span>Last run: {pipeline.lastRun}</span>
                  </div>
                </div>
                <Button variant="outline" size="sm"><Play className="mr-1 size-3" />Run</Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
