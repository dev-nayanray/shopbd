'use client';

import { DollarSign, Calendar, ChevronRight } from 'lucide-react';
import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import type { Deal, DealStage } from './types';

const STAGE_ORDER: DealStage[] = ['Discovery', 'Proposal', 'Negotiation', 'Closed Won', 'Closed Lost'];

const STAGE_COLORS: Record<DealStage, string> = {
  Discovery: 'border-l-blue-500',
  Proposal: 'border-l-amber-500',
  Negotiation: 'border-l-orange-500',
  'Closed Won': 'border-l-emerald-500',
  'Closed Lost': 'border-l-red-500',
};

const DEMO_DEALS: Deal[] = [
  { id: 'D-001', name: 'Enterprise License', company: 'Acme Corp', value: 120000, probability: 25, stage: 'Discovery', closeDate: '2025-04-15', owner: 'Mike R.' },
  { id: 'D-002', name: 'Platform Upgrade', company: 'TechStart', value: 48000, probability: 50, stage: 'Proposal', closeDate: '2025-03-20', owner: 'Sarah K.' },
  { id: 'D-003', name: 'Multi-region Setup', company: 'GlobalTrade', value: 250000, probability: 75, stage: 'Negotiation', closeDate: '2025-03-10', owner: 'Mike R.' },
  { id: 'D-004', name: 'Starter Package', company: 'ShopEasy', value: 15000, probability: 90, stage: 'Closed Won', closeDate: '2025-02-28', owner: 'Sarah K.' },
  { id: 'D-005', name: 'Custom Integration', company: 'RetailPro', value: 85000, probability: 0, stage: 'Closed Lost', closeDate: '2025-02-15', owner: 'Mike R.' },
];

export function Deals() {
  const [deals, setDeals] = useState<Deal[]>(DEMO_DEALS);
  const [filterStage, setFilterStage] = useState<DealStage | 'all'>('all');

  const filtered = filterStage === 'all' ? deals : deals.filter((d) => d.stage === filterStage);

  function moveStage(id: string, newStage: DealStage) {
    setDeals((prev) => prev.map((d) => d.id === id ? { ...d, stage: newStage } : d));
  }

  const nextStageIdx = (stage: DealStage): DealStage | null => {
    const idx = STAGE_ORDER.indexOf(stage);
    if (idx < 2) return STAGE_ORDER[idx + 1];
    return null;
  };

  const pipelineValue = deals.filter((d) => d.stage !== 'Closed Lost').reduce((sum, d) => sum + d.value, 0);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="text-sm text-muted-foreground">
          Pipeline Value: <span className="font-bold text-foreground">${(pipelineValue / 1000).toFixed(0)}k</span>
        </div>
        <Select value={filterStage} onValueChange={(v) => setFilterStage(v as DealStage | 'all')}>
          <SelectTrigger className="w-[160px]"><SelectValue placeholder="Stage" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Stages</SelectItem>
            {STAGE_ORDER.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((deal) => {
          const next = nextStageIdx(deal.stage);
          return (
            <Card key={deal.id} className={`border-l-4 ${STAGE_COLORS[deal.stage]}`}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center justify-between">
                  <span>{deal.name}</span>
                  <Badge variant="outline" className="text-xs">{deal.stage}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Company</span><span>{deal.company}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Value</span><span className="font-semibold flex items-center gap-1"><DollarSign className="size-3" />{deal.value.toLocaleString()}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Probability</span><span>{deal.probability}%</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Close Date</span><span className="flex items-center gap-1"><Calendar className="size-3" />{deal.closeDate}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Owner</span><span>{deal.owner}</span></div>
                {next && (
                  <Button size="sm" variant="outline" className="w-full mt-2" onClick={() => moveStage(deal.id, next)}>
                    Move to {next} <ChevronRight className="size-3 ml-1" />
                  </Button>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

export default Deals;
