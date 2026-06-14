'use client';

import { Bot, Zap, BookOpen, AlertTriangle, ToggleLeft, Settings } from 'lucide-react';
import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import type { AIAgentConfig } from './types';

const DEMO_AGENTS: AIAgentConfig[] = [
  { id: 'ai-1', name: 'OrderBot', enabled: true, autoRespond: true, escalationThreshold: 70, trainedOnKB: ['Orders', 'Shipping'], accuracy: 92, resolvedCount: 1580, escalatedCount: 120 },
  { id: 'ai-2', name: 'PaymentHelper', enabled: true, autoRespond: true, escalationThreshold: 60, trainedOnKB: ['Payments'], accuracy: 88, resolvedCount: 890, escalatedCount: 95 },
  { id: 'ai-3', name: 'AccountGuide', enabled: false, autoRespond: false, escalationThreshold: 50, trainedOnKB: ['Account'], accuracy: 75, resolvedCount: 340, escalatedCount: 85 },
];

export function AIAgent() {
  const [agents, setAgents] = useState<AIAgentConfig[]>(DEMO_AGENTS);

  function toggleAgent(id: string) {
    setAgents((prev) => prev.map((a) => a.id === id ? { ...a, enabled: !a.enabled } : a));
  }

  function toggleAutoRespond(id: string) {
    setAgents((prev) => prev.map((a) => a.id === id ? { ...a, autoRespond: !a.autoRespond } : a));
  }

  function updateThreshold(id: string, value: number) {
    setAgents((prev) => prev.map((a) => a.id === id ? { ...a, escalationThreshold: value } : a));
  }

  return (
    <div className="space-y-4">
      {agents.map((agent) => {
        const total = agent.resolvedCount + agent.escalatedCount;
        const resolveRate = total > 0 ? Math.round((agent.resolvedCount / total) * 100) : 0;
        return (
          <Card key={agent.id} className={!agent.enabled ? 'opacity-60' : ''}>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2">
                  <Bot className="size-5 text-emerald-600" />{agent.name}
                  <Badge className={agent.enabled ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300' : 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300'}>
                    {agent.enabled ? 'Active' : 'Disabled'}
                  </Badge>
                </CardTitle>
                <Switch checked={agent.enabled} onCheckedChange={() => toggleAgent(agent.id)} />
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div><div className="text-xs text-muted-foreground">Accuracy</div><div className="text-lg font-bold">{agent.accuracy}%</div><Progress value={agent.accuracy} className="h-1.5 mt-1" /></div>
                <div><div className="text-xs text-muted-foreground">Resolved</div><div className="text-lg font-bold text-emerald-600">{agent.resolvedCount}</div></div>
                <div><div className="text-xs text-muted-foreground">Escalated</div><div className="text-lg font-bold text-amber-600">{agent.escalatedCount}</div></div>
                <div><div className="text-xs text-muted-foreground">Resolution Rate</div><div className="text-lg font-bold">{resolveRate}%</div></div>
              </div>
              <div className="space-y-3 border-t pt-3">
                <div className="flex items-center justify-between">
                  <Label className="flex items-center gap-2"><Zap className="size-4" />Auto-Respond</Label>
                  <Switch checked={agent.autoRespond} onCheckedChange={() => toggleAutoRespond(agent.id)} disabled={!agent.enabled} />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2"><AlertTriangle className="size-4" />Escalation Threshold: {agent.escalationThreshold}%</Label>
                  <Slider value={[agent.escalationThreshold]} onValueChange={([v]) => updateThreshold(agent.id, v)} max={100} step={5} disabled={!agent.enabled} />
                  <p className="text-xs text-muted-foreground">Escalate to human if confidence below {agent.escalationThreshold}%</p>
                </div>
                <div>
                  <Label className="flex items-center gap-2 mb-2"><BookOpen className="size-4" />Trained on KB Categories</Label>
                  <div className="flex gap-2 flex-wrap">{agent.trainedOnKB.map((kb) => <Badge key={kb} variant="outline">{kb}</Badge>)}</div>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

export default AIAgent;
