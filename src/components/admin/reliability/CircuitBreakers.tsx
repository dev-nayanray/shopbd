'use client';

import { Zap, Settings, RotateCcw } from 'lucide-react';
import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { CB_STATE_COLORS } from './types';
import type { CircuitBreaker } from './types';

const DEMO_BREAKERS: CircuitBreaker[] = [
  { id: 'cb1', service: 'Payment Gateway', state: 'closed', failureCount: 0, threshold: 5, timeout: '30s', lastStateChange: '2 hours ago', uptime: '99.98%' },
  { id: 'cb2', service: 'Inventory API', state: 'closed', failureCount: 2, threshold: 5, timeout: '30s', lastStateChange: '45 min ago', uptime: '99.95%' },
  { id: 'cb3', service: 'Email Service', state: 'open', failureCount: 8, threshold: 5, timeout: '60s', lastStateChange: '5 min ago', uptime: '98.50%' },
  { id: 'cb4', service: 'Search Engine', state: 'half-open', failureCount: 3, threshold: 5, timeout: '45s', lastStateChange: '2 min ago', uptime: '99.80%' },
  { id: 'cb5', service: 'Analytics Pipeline', state: 'closed', failureCount: 0, threshold: 10, timeout: '30s', lastStateChange: '1 day ago', uptime: '99.99%' },
  { id: 'cb6', service: 'CDN Origin', state: 'closed', failureCount: 1, threshold: 5, timeout: '15s', lastStateChange: '3 hours ago', uptime: '99.97%' },
];

export function CircuitBreakers() {
  const [breakers, setBreakers] = useState<CircuitBreaker[]>(DEMO_BREAKERS);

  function resetBreaker(id: string) {
    setBreakers((prev) => prev.map((b) => b.id === id ? { ...b, state: 'closed' as const, failureCount: 0, lastStateChange: 'Just now' } : b));
  }

  const openCount = breakers.filter((b) => b.state === 'open').length;
  const halfOpenCount = breakers.filter((b) => b.state === 'half-open').length;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-4">
        <Card><CardContent className="p-4 text-center">
          <div className="text-2xl font-bold text-emerald-600">{breakers.filter((b) => b.state === 'closed').length}</div>
          <div className="text-xs text-muted-foreground">Closed (Healthy)</div>
        </CardContent></Card>
        <Card><CardContent className="p-4 text-center">
          <div className="text-2xl font-bold text-red-600">{openCount}</div>
          <div className="text-xs text-muted-foreground">Open (Failing)</div>
        </CardContent></Card>
        <Card><CardContent className="p-4 text-center">
          <div className="text-2xl font-bold text-amber-600">{halfOpenCount}</div>
          <div className="text-xs text-muted-foreground">Half-Open (Testing)</div>
        </CardContent></Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {breakers.map((cb) => (
          <Card key={cb.id} className={cb.state === 'open' ? 'border-red-200 dark:border-red-800' : ''}>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2"><Zap className="size-4 text-emerald-600" />{cb.service}</CardTitle>
                <Badge className={CB_STATE_COLORS[cb.state]}>{cb.state}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="grid grid-cols-2 gap-2">
                <div><span className="text-muted-foreground">Failures</span><div className="font-semibold">{cb.failureCount} / {cb.threshold}</div></div>
                <div><span className="text-muted-foreground">Timeout</span><div className="font-semibold">{cb.timeout}</div></div>
                <div><span className="text-muted-foreground">Uptime</span><div className="font-semibold">{cb.uptime}</div></div>
                <div><span className="text-muted-foreground">Last Change</span><div className="text-xs">{cb.lastStateChange}</div></div>
              </div>
              <Progress value={Math.min((cb.failureCount / cb.threshold) * 100, 100)} className="h-1.5" />
              {cb.state !== 'closed' && (
                <Button size="sm" variant="outline" className="w-full" onClick={() => resetBreaker(cb.id)}>
                  <RotateCcw className="size-3 mr-1" />Reset to Closed
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default CircuitBreakers;
