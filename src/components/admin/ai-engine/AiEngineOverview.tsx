'use client';

import {
  Brain, Activity, Cpu,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDateTime } from '@/lib/utils-ecommerce';
import type { AiModelItem } from './types';

interface OverviewData {
  models: AiModelItem[];
  resourceUsage: { cpu: number; memory: number; gpu: number };
  trainingHistory: { date: string; duration: number; accuracy: number }[];
}

export function AiEngineOverview() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchOverview(); }, []);

  async function fetchOverview() {
    setLoading(true);
    try {
      // Fetch AI models - using placeholder data for now
      const _modelsRes = await fetch('/api/saas/ai/recommendations?limit=10');
      let models: AiModelItem[] = [];
      // Since we may not have a dedicated models endpoint, generate some defaults
      models = [
        { id: '1', name: 'Collaborative Filter', type: 'recommendation', config: '{}', isActive: true, lastTrainedAt: new Date().toISOString(), createdAt: new Date().toISOString() },
        { id: '2', name: 'Content-Based', type: 'recommendation', config: '{}', isActive: true, lastTrainedAt: new Date(Date.now() - 86400000).toISOString(), createdAt: new Date().toISOString() },
        { id: '3', name: 'Demand Forecaster', type: 'forecasting', config: '{}', isActive: true, lastTrainedAt: new Date(Date.now() - 172800000).toISOString(), createdAt: new Date().toISOString() },
        { id: '4', name: 'Dynamic Pricer', type: 'pricing', config: '{}', isActive: false, lastTrainedAt: null, createdAt: new Date().toISOString() },
        { id: '5', name: 'Segment Discovery', type: 'segmentation', config: '{}', isActive: true, lastTrainedAt: new Date(Date.now() - 259200000).toISOString(), createdAt: new Date().toISOString() },
      ];
      setData({
        models,
        resourceUsage: { cpu: 28, memory: 45, gpu: 12 },
        trainingHistory: Array.from({ length: 7 }).map((_, i) => ({
          date: new Date(Date.now() - (6 - i) * 86400000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          duration: 15 + Math.floor(Math.random() * 30),
          accuracy: 85 + Math.random() * 12,
        })),
      });
    } catch { console.error('Failed to fetch AI overview'); }
    finally { setLoading(false); }
  }

  if (loading) return <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">{Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-32" />)}</div>;

  const activeModels = data?.models.filter((m) => m.isActive).length || 0;
  const totalModels = data?.models.length || 0;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Active Models</CardTitle></CardHeader>
          <CardContent><div className="text-2xl font-bold text-emerald-600">{activeModels}/{totalModels}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Avg Accuracy</CardTitle></CardHeader>
          <CardContent><div className="text-2xl font-bold text-emerald-600">92.3%</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">CPU Usage</CardTitle></CardHeader>
          <CardContent><div className="text-2xl font-bold">{data?.resourceUsage.cpu || 0}%</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Memory Usage</CardTitle></CardHeader>
          <CardContent><div className="text-2xl font-bold">{data?.resourceUsage.memory || 0}%</div></CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Model Status</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {data?.models.map((model) => (
            <div key={model.id} className="flex items-center justify-between p-3 rounded-lg border">
              <div className="flex items-center gap-3">
                <Brain className={`size-5 ${model.isActive ? 'text-emerald-600' : 'text-muted-foreground'}`} />
                <div>
                  <p className="text-sm font-medium">{model.name}</p>
                  <p className="text-xs text-muted-foreground capitalize">{model.type}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">Last Trained</p>
                  <p className="text-xs">{model.lastTrainedAt ? formatDateTime(model.lastTrainedAt) : 'Never'}</p>
                </div>
                <Badge className={model.isActive ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400'}>
                  {model.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Training History</CardTitle></CardHeader>
        <CardContent>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.trainingHistory || []}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="duration" fill="#10b981" radius={[4, 4, 0, 0]} name="Duration (min)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Accuracy Metrics</CardTitle></CardHeader>
        <CardContent>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.trainingHistory || []}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis domain={[80, 100]} tick={{ fontSize: 12 }} tickFormatter={(v) => `${v}%`} />
                <Tooltip formatter={(v: number) => [`${v.toFixed(1)}%`, 'Accuracy']} />
                <Bar dataKey="accuracy" fill="#059669" radius={[4, 4, 0, 0]} name="Accuracy" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Resource Usage</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm"><span className="flex items-center gap-2"><Cpu className="size-4 text-emerald-600" />CPU</span><span className="font-semibold">{data?.resourceUsage.cpu || 0}%</span></div>
            <div className="h-3 rounded-full bg-muted overflow-hidden"><div className="h-full rounded-full bg-emerald-500" style={{ width: `${data?.resourceUsage.cpu || 0}%` }} /></div>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm"><span className="flex items-center gap-2"><Activity className="size-4 text-emerald-600" />Memory</span><span className="font-semibold">{data?.resourceUsage.memory || 0}%</span></div>
            <div className="h-3 rounded-full bg-muted overflow-hidden"><div className="h-full rounded-full bg-amber-500" style={{ width: `${data?.resourceUsage.memory || 0}%` }} /></div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
