'use client';

import { Users, RefreshCw, UserCheck, Clock } from 'lucide-react';
import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { WarehouseStaff } from './types';

const MOCK_STAFF: WarehouseStaff[] = [
  { id: '1', name: 'Rahim Uddin', role: 'picker', zone: 'storage', shiftsCompleted: 22, picksToday: 45, packsToday: 0, status: 'active' },
  { id: '2', name: 'Karim Hossain', role: 'packer', zone: 'packing', shiftsCompleted: 20, picksToday: 0, packsToday: 32, status: 'active' },
  { id: '3', name: 'Fatima Begum', role: 'picker', zone: 'receiving', shiftsCompleted: 18, picksToday: 38, packsToday: 0, status: 'active' },
  { id: '4', name: 'Anis Rahman', role: 'supervisor', zone: null, shiftsCompleted: 25, picksToday: 0, packsToday: 0, status: 'active' },
  { id: '5', name: 'Sadia Islam', role: 'packer', zone: 'shipping', shiftsCompleted: 15, picksToday: 0, packsToday: 28, status: 'on_leave' },
  { id: '6', name: 'Mizanur Ali', role: 'picker', zone: 'storage', shiftsCompleted: 12, picksToday: 22, packsToday: 0, status: 'active' },
];

const ROLE_COLORS: Record<string, string> = {
  picker: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  packer: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  supervisor: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
  receiver: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
};

export function Staff() {
  const [staff] = useState<WarehouseStaff[]>(MOCK_STAFF);
  const [roleFilter, setRoleFilter] = useState('all');

  const filtered = roleFilter === 'all' ? staff : staff.filter(s => s.role === roleFilter);
  const totalPicks = staff.reduce((s, m) => s + m.picksToday, 0);
  const totalPacks = staff.reduce((s, m) => s + m.packsToday, 0);
  const activeStaff = staff.filter(s => s.status === 'active').length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          <select className="text-sm border rounded px-2 py-1 bg-background" value={roleFilter} onChange={e => setRoleFilter(e.target.value)}>
            <option value="all">All Roles</option>
            <option value="picker">Picker</option>
            <option value="packer">Packer</option>
            <option value="supervisor">Supervisor</option>
          </select>
        </div>
        <Button variant="outline" size="sm"><RefreshCw className="mr-1 size-3.5" />Refresh</Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Staff', value: staff.length, icon: Users, color: 'text-emerald-600' },
          { label: 'Active Now', value: activeStaff, icon: UserCheck, color: 'text-blue-600' },
          { label: 'Picks Today', value: totalPicks, icon: Clock, color: 'text-amber-600' },
          { label: 'Packs Today', value: totalPacks, icon: Clock, color: 'text-purple-600' },
        ].map(s => (
          <Card key={s.label}>
            <CardContent className="p-4 flex items-center gap-3">
              <s.icon className={`size-5 ${s.color}`} />
              <div><p className="text-2xl font-bold">{s.value}</p><p className="text-xs text-muted-foreground">{s.label}</p></div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-base">Warehouse Staff</CardTitle></CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Role</TableHead><TableHead>Zone</TableHead><TableHead>Shifts</TableHead><TableHead>Picks</TableHead><TableHead>Packs</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
            <TableBody>
              {filtered.map(s => (
                <TableRow key={s.id}>
                  <TableCell className="font-medium">{s.name}</TableCell>
                  <TableCell><Badge className={ROLE_COLORS[s.role] || ''}>{s.role}</Badge></TableCell>
                  <TableCell className="text-sm capitalize">{s.zone || 'All'}</TableCell>
                  <TableCell className="text-sm">{s.shiftsCompleted}</TableCell>
                  <TableCell className="text-sm font-medium text-emerald-600">{s.picksToday}</TableCell>
                  <TableCell className="text-sm font-medium text-blue-600">{s.packsToday}</TableCell>
                  <TableCell><Badge variant={s.status === 'active' ? 'default' : 'secondary'}>{s.status === 'on_leave' ? 'On Leave' : s.status}</Badge></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
