'use client';

import {
  Trophy, Target,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { formatCurrency } from './types';
import type { SalesTeamMember } from './types';

export function CrmSalesTeam() {
  const [members, setMembers] = useState<SalesTeamMember[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchTeam(); }, []);

  async function fetchTeam() {
    setLoading(true);
    try {
      const res = await fetch('/api/crm/sales-team');
      if (res.ok) {
        const json = await res.json();
        setMembers(json.members || json.data || []);
      }
    } catch { console.error('Failed to fetch sales team'); }
    finally { setLoading(false); }
  }

  const roleColor: Record<string, string> = {
    rep: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
    senior_rep: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
    team_lead: 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300',
    manager: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
    director: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
  };

  const leaderboard = [...(members.length > 0 ? members : [
    { id: '1', userId: '1', role: 'senior_rep', team: 'A', quota: 500000, commissionRate: 8, region: 'Dhaka', user: { id: '1', name: 'Rahim Khan', email: 'rahim@shopbd.com', avatar: null } },
    { id: '2', userId: '2', role: 'rep', team: 'A', quota: 300000, commissionRate: 5, region: 'Dhaka', user: { id: '2', name: 'Fatima Begum', email: 'fatima@shopbd.com', avatar: null } },
    { id: '3', userId: '3', role: 'team_lead', team: 'B', quota: 800000, commissionRate: 10, region: 'Chittagong', user: { id: '3', name: 'Kamal Hossain', email: 'kamal@shopbd.com', avatar: null } },
    { id: '4', userId: '4', role: 'rep', team: 'B', quota: 300000, commissionRate: 5, region: 'Chittagong', user: { id: '4', name: 'Nusrat Jahan', email: 'nusrat@shopbd.com', avatar: null } },
    { id: '5', userId: '5', role: 'manager', team: null, quota: 2000000, commissionRate: 12, region: null, user: { id: '5', name: 'Arif Mahmud', email: 'arif@shopbd.com', avatar: null } },
  ])].sort((a, b) => b.quota - a.quota);

  if (loading) return <div className="space-y-4">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-40" />)}</div>;

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2"><Trophy className="size-5 text-emerald-600" /><CardTitle className="text-base">Performance Leaderboard</CardTitle></div>
        </CardHeader>
        <CardContent className="space-y-3">
          {leaderboard.slice(0, 3).map((member, i) => (
            <div key={member.id} className={`flex items-center gap-4 p-4 rounded-lg ${i === 0 ? 'bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800' : i === 1 ? 'bg-gray-50 dark:bg-gray-900/30 border' : 'bg-orange-50 dark:bg-orange-950/30 border border-orange-200 dark:border-orange-800'}`}>
              <div className={`size-10 rounded-full flex items-center justify-center font-bold ${i === 0 ? 'bg-amber-200 text-amber-800' : i === 1 ? 'bg-gray-200 text-gray-800' : 'bg-orange-200 text-orange-800'}`}>
                #{i + 1}
              </div>
              <div className="flex-1">
                <p className="font-semibold">{member.user?.name || 'Unknown'}</p>
                <p className="text-sm text-muted-foreground">{member.user?.email}</p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-emerald-600">{formatCurrency(member.quota)}</p>
                <p className="text-xs text-muted-foreground">Quota</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Team Members</CardTitle></CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow><TableHead>Name</TableHead><TableHead>Role</TableHead><TableHead>Team</TableHead><TableHead>Quota</TableHead><TableHead>Commission</TableHead><TableHead>Territory</TableHead></TableRow>
              </TableHeader>
              <TableBody>
                {leaderboard.map((member) => (
                  <TableRow key={member.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="size-8 rounded-full bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center text-emerald-700 dark:text-emerald-300 text-xs font-bold">
                          {(member.user?.name || 'U').charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-medium">{member.user?.name || 'Unknown'}</p>
                          <p className="text-xs text-muted-foreground">{member.user?.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell><Badge className={roleColor[member.role] || ''}>{member.role.replace('_', ' ')}</Badge></TableCell>
                    <TableCell className="text-sm">{member.team || '—'}</TableCell>
                    <TableCell className="font-medium">{formatCurrency(member.quota)}</TableCell>
                    <TableCell className="text-sm">{member.commissionRate}%</TableCell>
                    <TableCell className="text-sm">{member.region || '—'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
