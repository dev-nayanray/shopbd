'use client';

import { Plus, Search, Eye, Edit } from 'lucide-react';
import React, { useEffect, useState, useCallback } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { EMPLOYEE_STATUS_COLORS, formatCurrency } from './types';
import type { Employee } from './types';

export function HrmEmployees() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showDialog, setShowDialog] = useState(false);
  const [showDetail, setShowDetail] = useState<Employee | null>(null);
  const [editItem, setEditItem] = useState<Employee | null>(null);
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', phone: '', department: '', position: '', hireDate: new Date().toISOString().split('T')[0], salary: 0, status: 'active' });

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch('/api/hrm/employees');
      if (res.ok) {
        const json = await res.json();
        setEmployees(json.employees || json.data || []);
      }
    } catch { toast.error('Failed to fetch employees'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const filtered = employees.filter((e) => {
    const matchSearch = `${e.firstName} ${e.lastName} ${e.employeeId} ${e.email}`.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || e.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleSave = async () => {
    try {
      const res = await fetch('/api/hrm/employees', {
        method: editItem ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editItem ? { ...form, id: editItem.id } : form),
      });
      if (res.ok) {
        toast.success(editItem ? 'Employee updated' : 'Employee created');
        setShowDialog(false);
        setEditItem(null);
        fetchData();
      }
    } catch { toast.error('Failed to save employee'); }
  };

  if (loading) return <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12" />)}</div>;

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex gap-2 flex-1 max-w-lg">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
            <Input placeholder="Search employees..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-9" />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-32 h-9"><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="on_leave">On Leave</SelectItem>
              <SelectItem value="terminated">Terminated</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button onClick={() => { setEditItem(null); setForm({ firstName: '', lastName: '', email: '', phone: '', department: '', position: '', hireDate: new Date().toISOString().split('T')[0], salary: 0, status: 'active' }); setShowDialog(true); }} className="gap-1.5"><Plus className="size-4" /> Add Employee</Button>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Department</TableHead>
              <TableHead>Position</TableHead>
              <TableHead>Join Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((e) => (
              <TableRow key={e.id}>
                <TableCell className="font-mono text-sm">{e.employeeId}</TableCell>
                <TableCell>
                  <div>
                    <p className="font-medium">{e.firstName} {e.lastName}</p>
                    <p className="text-xs text-muted-foreground">{e.email}</p>
                  </div>
                </TableCell>
                <TableCell>{e.department || '—'}</TableCell>
                <TableCell>{e.position || '—'}</TableCell>
                <TableCell className="text-sm">{new Date(e.hireDate).toLocaleDateString()}</TableCell>
                <TableCell><Badge className={EMPLOYEE_STATUS_COLORS[e.status] || ''}>{e.status}</Badge></TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="icon" className="size-7" onClick={() => setShowDetail(e)}><Eye className="size-3.5" /></Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No employees found</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </Card>

      {/* Detail Dialog */}
      <Dialog open={!!showDetail} onOpenChange={() => setShowDetail(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Employee Detail</DialogTitle></DialogHeader>
          {showDetail && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div><span className="text-muted-foreground">ID:</span> <span className="font-mono">{showDetail.employeeId}</span></div>
                <div><span className="text-muted-foreground">Name:</span> <span className="font-semibold">{showDetail.firstName} {showDetail.lastName}</span></div>
                <div><span className="text-muted-foreground">Email:</span> {showDetail.email}</div>
                <div><span className="text-muted-foreground">Phone:</span> {showDetail.phone || '—'}</div>
                <div><span className="text-muted-foreground">Department:</span> {showDetail.department || '—'}</div>
                <div><span className="text-muted-foreground">Position:</span> {showDetail.position || '—'}</div>
                <div><span className="text-muted-foreground">Hire Date:</span> {new Date(showDetail.hireDate).toLocaleDateString()}</div>
                <div><span className="text-muted-foreground">Salary:</span> {formatCurrency(showDetail.salary)}</div>
              </div>
              <Separator />
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => { setEditItem(showDetail); setForm({ firstName: showDetail.firstName, lastName: showDetail.lastName, email: showDetail.email, phone: showDetail.phone || '', department: showDetail.department || '', position: showDetail.position || '', hireDate: new Date(showDetail.hireDate).toISOString().split('T')[0], salary: showDetail.salary, status: showDetail.status }); setShowDetail(null); setShowDialog(true); }}>Edit</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Create/Edit Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editItem ? 'Edit Employee' : 'New Employee'}</DialogTitle><DialogDescription>{editItem ? 'Update employee information' : 'Add a new employee'}</DialogDescription></DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>First Name</Label><Input value={form.firstName} onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))} /></div>
              <div className="space-y-2"><Label>Last Name</Label><Input value={form.lastName} onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))} /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Email</Label><Input type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} /></div>
              <div className="space-y-2"><Label>Phone</Label><Input value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Department</Label><Input value={form.department} onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))} /></div>
              <div className="space-y-2"><Label>Position</Label><Input value={form.position} onChange={(e) => setForm((f) => ({ ...f, position: e.target.value }))} /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Hire Date</Label><Input type="date" value={form.hireDate} onChange={(e) => setForm((f) => ({ ...f, hireDate: e.target.value }))} /></div>
              <div className="space-y-2"><Label>Salary</Label><Input type="number" value={form.salary || ''} onChange={(e) => setForm((f) => ({ ...f, salary: parseFloat(e.target.value) || 0 }))} /></div>
            </div>
            <Button onClick={handleSave} className="w-full" disabled={!form.firstName || !form.lastName || !form.email}>{editItem ? 'Update Employee' : 'Create Employee'}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
