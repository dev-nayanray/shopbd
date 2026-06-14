'use client';

import { UserPlus, ArrowRight, Search, Building } from 'lucide-react';
import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { LEAD_STAGE_COLORS } from './types';
import type { Lead, LeadStage } from './types';

const SOURCES = ['Website', 'Referral', 'LinkedIn', 'Cold Call', 'Trade Show', 'Inbound'];

const DEMO_LEADS: Lead[] = [
  { id: 'L-001', company: 'Acme Corp', contactName: 'John Doe', estimatedValue: 25000, probability: 30, stage: 'Lead', source: 'Website', nextFollowUp: '2025-03-05', assignedTo: null },
  { id: 'L-002', company: 'TechStart Inc', contactName: 'Jane Smith', estimatedValue: 48000, probability: 60, stage: 'Qualified', source: 'Referral', nextFollowUp: '2025-03-03', assignedTo: 'Mike R.' },
  { id: 'L-003', company: 'GlobalTrade', contactName: 'Bob Wilson', estimatedValue: 120000, probability: 75, stage: 'Proposal', source: 'LinkedIn', nextFollowUp: '2025-03-07', assignedTo: 'Sarah K.' },
  { id: 'L-004', company: 'ShopEasy', contactName: 'Alice Brown', estimatedValue: 35000, probability: 85, stage: 'Negotiation', source: 'Cold Call', nextFollowUp: '2025-03-04', assignedTo: 'Mike R.' },
  { id: 'L-005', company: 'RetailPro', contactName: 'Tom Davis', estimatedValue: 67000, probability: 10, stage: 'Lead', source: 'Trade Show', nextFollowUp: '2025-03-10', assignedTo: null },
];

export function Leads() {
  const [leads, setLeads] = useState<Lead[]>(DEMO_LEADS);
  const [search, setSearch] = useState('');
  const [filterSource, setFilterSource] = useState('all');

  const filtered = leads.filter((l) => {
    if (filterSource !== 'all' && l.source !== filterSource) return false;
    if (search && !l.company.toLowerCase().includes(search.toLowerCase()) && !l.contactName.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  function assignLead(id: string) {
    setLeads((prev) => prev.map((l) => l.id === id ? { ...l, assignedTo: 'You', stage: 'Qualified' as LeadStage } : l));
  }

  function convertToDeal(id: string) {
    setLeads((prev) => prev.map((l) => l.id === id ? { ...l, stage: 'Closed Won' as LeadStage } : l));
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <Input placeholder="Search leads..." value={search} onChange={(e) => setSearch(e.target.value)} className="sm:max-w-[260px]" />
        <Select value={filterSource} onValueChange={setFilterSource}>
          <SelectTrigger className="w-[160px]"><SelectValue placeholder="Source" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Sources</SelectItem>
            {SOURCES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Company</TableHead><TableHead>Contact</TableHead><TableHead className="hidden md:table-cell">Value</TableHead>
                <TableHead className="hidden md:table-cell">Score</TableHead><TableHead>Stage</TableHead><TableHead className="hidden lg:table-cell">Source</TableHead>
                <TableHead className="hidden lg:table-cell">Assigned</TableHead><TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((l) => (
                <TableRow key={l.id}>
                  <TableCell className="font-medium flex items-center gap-1.5"><Building className="size-3.5 text-muted-foreground" />{l.company}</TableCell>
                  <TableCell>{l.contactName}</TableCell>
                  <TableCell className="hidden md:table-cell">${(l.estimatedValue / 1000).toFixed(0)}k</TableCell>
                  <TableCell className="hidden md:table-cell">
                    <div className="flex items-center gap-1.5">
                      <div className={`size-2 rounded-full ${l.probability >= 70 ? 'bg-emerald-500' : l.probability >= 40 ? 'bg-amber-500' : 'bg-red-500'}`} />
                      {l.probability}%
                    </div>
                  </TableCell>
                  <TableCell><Badge className={LEAD_STAGE_COLORS[l.stage]}>{l.stage}</Badge></TableCell>
                  <TableCell className="hidden lg:table-cell">{l.source}</TableCell>
                  <TableCell className="hidden lg:table-cell">{l.assignedTo ?? <span className="text-muted-foreground">—</span>}</TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      {!l.assignedTo && <Button size="sm" variant="outline" onClick={() => assignLead(l.id)}><UserPlus className="size-3" /></Button>}
                      {l.stage !== 'Closed Won' && l.stage !== 'Closed Lost' && <Button size="sm" variant="outline" onClick={() => convertToDeal(l.id)}><ArrowRight className="size-3" /></Button>}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

export default Leads;
