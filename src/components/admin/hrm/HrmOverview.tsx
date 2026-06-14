'use client';

import { Users, UserCheck, CalendarDays, DollarSign, Clock } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { EMPLOYEE_STATUS_COLORS, LEAVE_STATUS_COLORS, formatCurrency } from './types';
import type { Employee, LeaveRequest } from './types';

export function HrmOverview() {
  const [loading, setLoading] = useState(true);
  const [totalEmployees, setTotalEmployees] = useState(0);
  const [activeEmployees, setActiveEmployees] = useState(0);
  const [pendingLeaves, setPendingLeaves] = useState(0);
  const [recentEmployees, setRecentEmployees] = useState<Employee[]>([]);
  const [recentLeaves, setRecentLeaves] = useState<LeaveRequest[]>([]);

  useEffect(() => { fetchOverview(); }, []);

  async function fetchOverview() {
    setLoading(true);
    try {
      const [empRes, leaveRes] = await Promise.allSettled([
        fetch('/api/hrm/employees?limit=5'),
        fetch('/api/hrm/leave-requests?limit=5'),
      ]);

      if (empRes.status === 'fulfilled' && empRes.value.ok) {
        const json = await empRes.value.json();
        const employees = json.employees || json.data || [];
        setTotalEmployees(employees.length);
        setActiveEmployees(employees.filter((e: { status: string }) => e.status === 'active').length);
        setRecentEmployees(employees.slice(0, 5));
      }

      if (leaveRes.status === 'fulfilled' && leaveRes.value.ok) {
        const json = await leaveRes.value.json();
        const leaves = json.requests || json.data || [];
        setPendingLeaves(leaves.filter((l: { status: string }) => l.status === 'pending').length);
        setRecentLeaves(leaves.slice(0, 5));
      }
    } catch { console.error('Failed to fetch HRM overview'); }
    finally { setLoading(false); }
  }

  if (loading) return <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-32" />)}</div>;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Total Employees</CardTitle></CardHeader>
          <CardContent><div className="text-2xl font-bold text-emerald-600">{totalEmployees}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Active</CardTitle></CardHeader>
          <CardContent><div className="text-2xl font-bold">{activeEmployees}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Pending Leaves</CardTitle></CardHeader>
          <CardContent><div className="text-2xl font-bold text-amber-600">{pendingLeaves}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">On Leave</CardTitle></CardHeader>
          <CardContent><div className="text-2xl font-bold">{totalEmployees - activeEmployees}</div></CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Users className="size-4" />Recent Employees</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {recentEmployees.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">No employees</p>
            ) : (
              recentEmployees.map((e) => (
                <div key={e.id} className="flex items-center justify-between p-3 rounded-lg border">
                  <div className="flex items-center gap-3">
                    <div className="size-8 rounded-full bg-emerald-100 dark:bg-emerald-900 flex items-center justify-center text-xs font-medium text-emerald-700 dark:text-emerald-300">
                      {e.firstName[0]}{e.lastName[0]}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{e.firstName} {e.lastName}</p>
                      <p className="text-xs text-muted-foreground">{e.position || e.employeeId}</p>
                    </div>
                  </div>
                  <Badge className={EMPLOYEE_STATUS_COLORS[e.status] || ''}>{e.status}</Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><CalendarDays className="size-4" />Recent Leave Requests</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {recentLeaves.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">No leave requests</p>
            ) : (
              recentLeaves.map((l) => (
                <div key={l.id} className="flex items-center justify-between p-3 rounded-lg border">
                  <div className="flex items-center gap-3">
                    <div className="size-8 rounded bg-muted flex items-center justify-center"><Clock className="size-4 text-muted-foreground" /></div>
                    <div>
                      <p className="text-sm font-medium">{l.employee ? `${l.employee.firstName} ${l.employee.lastName}` : l.employeeId}</p>
                      <p className="text-xs text-muted-foreground">{l.type} · {l.totalDays} days</p>
                    </div>
                  </div>
                  <Badge className={LEAVE_STATUS_COLORS[l.status] || ''}>{l.status}</Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
