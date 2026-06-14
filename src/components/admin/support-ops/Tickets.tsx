'use client';

import { Clock, AlertTriangle, User, ArrowUp, MessageSquare } from 'lucide-react';
import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { PRIORITY_COLORS, STATUS_COLORS } from './types';
import type { SupportTicket } from './types';

const DEMO_TICKETS: SupportTicket[] = [
  { id: 'TK-1001', subject: 'Order not received', category: 'Orders', priority: 'critical', status: 'sla_at_risk', customer: 'Alice M.', assignee: 'John S.', createdAt: '2025-03-01T08:00:00Z', slaDeadline: '2025-03-01T12:00:00Z', channel: 'email' },
  { id: 'TK-1002', subject: 'Payment failed on checkout', category: 'Payments', priority: 'high', status: 'in_progress', customer: 'Bob K.', assignee: 'Sarah L.', createdAt: '2025-03-01T09:00:00Z', slaDeadline: '2025-03-01T18:00:00Z', channel: 'chat' },
  { id: 'TK-1003', subject: 'Wrong item delivered', category: 'Orders', priority: 'high', status: 'open', customer: 'Carol T.', assignee: null, createdAt: '2025-03-01T10:00:00Z', slaDeadline: '2025-03-01T20:00:00Z', channel: 'phone' },
  { id: 'TK-1004', subject: 'Account locked', category: 'Account', priority: 'medium', status: 'in_progress', customer: 'Dave R.', assignee: 'Mike P.', createdAt: '2025-02-28T14:00:00Z', slaDeadline: '2025-03-02T14:00:00Z', channel: 'email' },
  { id: 'TK-1005', subject: 'Product inquiry', category: 'General', priority: 'low', status: 'open', customer: 'Eve N.', assignee: null, createdAt: '2025-03-01T11:00:00Z', slaDeadline: '2025-03-03T11:00:00Z', channel: 'social' },
];

function timeRemaining(deadline: string): string {
  const diff = new Date(deadline).getTime() - Date.now();
  if (diff <= 0) return 'Overdue';
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  return `${h}h ${m}m`;
}

export function Tickets() {
  const [tickets, setTickets] = useState<SupportTicket[]>(DEMO_TICKETS);
  const [filterPriority, setFilterPriority] = useState('all');
  const [search, setSearch] = useState('');

  const filtered = tickets.filter((t) => {
    if (filterPriority !== 'all' && t.priority !== filterPriority) return false;
    if (search && !t.subject.toLowerCase().includes(search.toLowerCase()) && !t.id.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  function assignTicket(id: string) {
    setTickets((prev) => prev.map((t) => t.id === id ? { ...t, assignee: 'You', status: 'in_progress' as const } : t));
  }

  function escalateTicket(id: string) {
    setTickets((prev) => prev.map((t) => t.id === id ? { ...t, priority: 'critical' as const, status: 'sla_at_risk' as const } : t));
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <Input placeholder="Search tickets..." value={search} onChange={(e) => setSearch(e.target.value)} className="sm:max-w-[260px]" />
        <Select value={filterPriority} onValueChange={setFilterPriority}>
          <SelectTrigger className="sm:w-[160px]"><SelectValue placeholder="Priority" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Priorities</SelectItem>
            <SelectItem value="critical">Critical</SelectItem>
            <SelectItem value="high">High</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="low">Low</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead><TableHead>Subject</TableHead><TableHead className="hidden md:table-cell">Priority</TableHead>
                <TableHead>Status</TableHead><TableHead className="hidden lg:table-cell">SLA</TableHead>
                <TableHead className="hidden lg:table-cell">Assignee</TableHead><TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((t) => (
                <TableRow key={t.id}>
                  <TableCell className="font-mono text-xs">{t.id}</TableCell>
                  <TableCell className="max-w-[200px] truncate">{t.subject}</TableCell>
                  <TableCell className="hidden md:table-cell"><Badge className={PRIORITY_COLORS[t.priority]}>{t.priority}</Badge></TableCell>
                  <TableCell><Badge className={STATUS_COLORS[t.status]}>{t.status.replace('_', ' ')}</Badge></TableCell>
                  <TableCell className="hidden lg:table-cell">
                    <span className={`text-xs flex items-center gap-1 ${timeRemaining(t.slaDeadline) === 'Overdue' ? 'text-red-600 font-semibold' : ''}`}>
                      <Clock className="size-3" />{timeRemaining(t.slaDeadline)}
                    </span>
                  </TableCell>
                  <TableCell className="hidden lg:table-cell">{t.assignee ?? <span className="text-muted-foreground">Unassigned</span>}</TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      {!t.assignee && <Button size="sm" variant="outline" onClick={() => assignTicket(t.id)}><User className="size-3" /></Button>}
                      <Button size="sm" variant="outline" onClick={() => escalateTicket(t.id)}><ArrowUp className="size-3" /></Button>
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

export default Tickets;
