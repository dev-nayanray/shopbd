'use client';

import {
  ArrowUpDown,
  Ban,
  Briefcase,
  Building2,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  Clock,
  Database,
  Download,
  Eye,
  Globe,
  Key,
  Loader2,
  Mail,
  MapPin,
  Monitor,
  MoreHorizontal,
  Pencil,
  Phone,
  Plus,
  Search,
  Shield,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { formatDate, getStatusColor, timeAgo } from '@/lib/utils-ecommerce';
import type { AdminUser } from './types';

const ROLES = [
  { value: 'super_admin', label: 'Super Admin' },
  { value: 'admin', label: 'Admin' },
  { value: 'manager', label: 'Manager' },
  { value: 'staff', label: 'Staff' },
  { value: 'vendor', label: 'Vendor' },
  { value: 'customer', label: 'Customer' },
  { value: 'support_agent', label: 'Support Agent' },
  { value: 'finance_manager', label: 'Finance Manager' },
  { value: 'marketing_manager', label: 'Marketing Manager' },
];

const STATUSES = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
  { value: 'suspended', label: 'Suspended' },
  { value: 'banned', label: 'Banned' },
];

const SORT_OPTIONS = [
  { value: 'createdAt', label: 'Date Created' },
  { value: 'name', label: 'Name' },
  { value: 'email', label: 'Email' },
  { value: 'lastLoginAt', label: 'Last Login' },
];

const ROLE_LABELS: Record<string, string> = Object.fromEntries(ROLES.map(r => [r.value, r.label]));

export function UsersList() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sort, setSort] = useState('createdAt');
  const [order, setOrder] = useState('desc');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [selectedUsers, setSelectedUsers] = useState<Set<string>>(new Set());
  const [bulkAction, setBulkAction] = useState('');
  const [bulkRole, setBulkRole] = useState('');
  const [bulkLoading, setBulkLoading] = useState(false);

  // Dialog states
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [viewOpen, setViewOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [viewUser, setViewUser] = useState<AdminUser | null>(null);
  const [saving, setSaving] = useState(false);

  // Form states
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPassword, setFormPassword] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formRole, setFormRole] = useState('customer');
  const [formCompany, setFormCompany] = useState('');
  const [formStatus, setFormStatus] = useState('active');
  const [formJobTitle, setFormJobTitle] = useState('');
  const [formDepartment, setFormDepartment] = useState('');
  const [formBio, setFormBio] = useState('');

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: String(page),
        limit: '20',
        ...(search && { search }),
        ...(roleFilter && { role: roleFilter }),
        ...(statusFilter && { status: statusFilter }),
        sort,
        order,
      });
      const res = await fetch(`/api/admin/users?${params}`);
      if (res.ok) {
        const json = await res.json();
        setUsers(json.users || []);
        setTotalPages(json.pagination?.totalPages || 1);
        setTotal(json.pagination?.total || 0);
      }
    } catch (error) {
      console.error('Failed to fetch users:', error);
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  }, [page, search, roleFilter, statusFilter, sort, order]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const resetForm = () => {
    setFormName('');
    setFormEmail('');
    setFormPassword('');
    setFormPhone('');
    setFormRole('customer');
    setFormCompany('');
    setFormStatus('active');
    setFormJobTitle('');
    setFormDepartment('');
    setFormBio('');
  };

  const openCreateDialog = () => {
    resetForm();
    setCreateOpen(true);
  };

  const openEditDialog = (user: AdminUser) => {
    setSelectedUser(user);
    setFormName(user.name || '');
    setFormEmail(user.email);
    setFormPassword('');
    setFormPhone(user.phone || '');
    setFormRole(user.role);
    setFormCompany(user.company || '');
    setFormStatus(user.status);
    setFormJobTitle(user.jobTitle || '');
    setFormDepartment(user.department || '');
    setFormBio('');
    setEditOpen(true);
  };

  const openViewDialog = async (user: AdminUser) => {
    try {
      const res = await fetch(`/api/admin/users/${user.id}`);
      if (res.ok) {
        const json = await res.json();
        setViewUser(json.user);
      } else {
        setViewUser(user);
      }
    } catch {
      setViewUser(user);
    }
    setViewOpen(true);
  };

  const openDeleteDialog = (user: AdminUser) => {
    setSelectedUser(user);
    setDeleteOpen(true);
  };

  const handleCreate = async () => {
    if (!formName.trim()) { toast.error('Name is required'); return; }
    if (!formEmail.trim()) { toast.error('Email is required'); return; }
    if (!formPassword.trim()) { toast.error('Password is required'); return; }
    if (formPassword.length < 6) { toast.error('Password must be at least 6 characters'); return; }

    try {
      setSaving(true);
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formName,
          email: formEmail,
          password: formPassword,
          phone: formPhone || undefined,
          role: formRole,
          company: formCompany || undefined,
          status: formStatus,
          jobTitle: formJobTitle || undefined,
          department: formDepartment || undefined,
          bio: formBio || undefined,
        }),
      });
      const json = await res.json();
      if (json.success) {
        toast.success('User created successfully');
        setCreateOpen(false);
        resetForm();
        fetchUsers();
      } else {
        toast.error(json.error || 'Failed to create user');
      }
    } catch {
      toast.error('Failed to create user');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = async () => {
    if (!selectedUser) return;
    if (!formEmail.trim()) { toast.error('Email is required'); return; }

    try {
      setSaving(true);
      const body: Record<string, unknown> = {
        name: formName,
        email: formEmail,
        phone: formPhone || null,
        role: formRole,
        company: formCompany || null,
        status: formStatus,
        jobTitle: formJobTitle || null,
        department: formDepartment || null,
        bio: formBio || null,
      };
      if (formPassword) {
        if (formPassword.length < 6) { toast.error('Password must be at least 6 characters'); setSaving(false); return; }
        body.password = formPassword;
      }
      const res = await fetch(`/api/admin/users/${selectedUser.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (json.success) {
        toast.success('User updated successfully');
        setEditOpen(false);
        fetchUsers();
      } else {
        toast.error(json.error || 'Failed to update user');
      }
    } catch {
      toast.error('Failed to update user');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (hard = false) => {
    if (!selectedUser) return;
    try {
      setSaving(true);
      const url = `/api/admin/users/${selectedUser.id}${hard ? '?hard=true' : ''}`;
      const res = await fetch(url, { method: 'DELETE' });
      const json = await res.json();
      if (json.success) {
        toast.success(hard ? 'User permanently deleted' : 'User suspended');
        setDeleteOpen(false);
        fetchUsers();
      } else {
        toast.error(json.error || 'Failed to delete user');
      }
    } catch {
      toast.error('Failed to delete user');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (user: AdminUser) => {
    const newStatus = user.status === 'active' ? 'suspended' : 'active';
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      const json = await res.json();
      if (json.success) {
        toast.success(`User ${newStatus === 'active' ? 'activated' : 'suspended'}`);
        fetchUsers();
      } else {
        toast.error(json.error || 'Failed to update status');
      }
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleBulkAction = async () => {
    if (selectedUsers.size === 0) { toast.error('No users selected'); return; }
    if (!bulkAction) { toast.error('Select an action'); return; }
    if (bulkAction === 'assign-role' && !bulkRole) { toast.error('Select a role'); return; }

    try {
      setBulkLoading(true);
      const res = await fetch('/api/admin/users/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: bulkAction,
          userIds: Array.from(selectedUsers),
          ...(bulkAction === 'assign-role' && { role: bulkRole }),
        }),
      });
      const json = await res.json();
      if (json.success) {
        toast.success(json.message);
        setSelectedUsers(new Set());
        setBulkAction('');
        setBulkRole('');
        fetchUsers();
      } else {
        toast.error(json.error || 'Bulk action failed');
      }
    } catch {
      toast.error('Bulk action failed');
    } finally {
      setBulkLoading(false);
    }
  };

  const handleExport = () => {
    const params = new URLSearchParams({
      ...(search && { search }),
      ...(roleFilter && { role: roleFilter }),
      ...(statusFilter && { status: statusFilter }),
    });
    window.open(`/api/admin/users/export?${params}`, '_blank');
    toast.success('Export started');
  };

  const handleSeed = async () => {
    try {
      const res = await fetch('/api/cms/seed', { method: 'POST' });
      const json = await res.json();
      if (json.success) {
        toast.success('Seed data created');
        fetchUsers();
      } else {
        toast.error(json.error || 'Seed failed');
      }
    } catch {
      toast.error('Seed failed');
    }
  };

  const toggleSelectAll = () => {
    if (selectedUsers.size === users.length) {
      setSelectedUsers(new Set());
    } else {
      setSelectedUsers(new Set(users.map(u => u.id)));
    }
  };

  const toggleSelectUser = (id: string) => {
    const next = new Set(selectedUsers);
    if (next.has(id)) next.delete(id); else next.add(id);
    setSelectedUsers(next);
  };

  const toggleSort = (field: string) => {
    if (sort === field) {
      setOrder(order === 'asc' ? 'desc' : 'asc');
    } else {
      setSort(field);
      setOrder('asc');
    }
    setPage(1);
  };

  const getInitials = (name: string | null, email: string) => {
    if (name) return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
    return email.slice(0, 2).toUpperCase();
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, email, or phone..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="pl-9"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          <Select value={roleFilter} onValueChange={(v) => { setRoleFilter(v === '__all__' ? '' : v); setPage(1); }}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="All Roles" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__all__">All Roles</SelectItem>
              {ROLES.map(r => (
                <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v === '__all__' ? '' : v); setPage(1); }}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="All Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__all__">All Status</SelectItem>
              {STATUSES.map(s => (
                <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={sort} onValueChange={(v) => { setSort(v); setPage(1); }}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map(s => (
                <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="outline" size="icon" onClick={() => setOrder(order === 'asc' ? 'desc' : 'asc')}>
            <ArrowUpDown className="size-4" />
          </Button>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={openCreateDialog} size="sm">
          <Plus className="size-4 mr-1" /> Add User
        </Button>
        <Button variant="outline" size="sm" onClick={handleExport}>
          <Download className="size-4 mr-1" /> Export
        </Button>
        <Button variant="outline" size="sm" onClick={handleSeed}>
          <Database className="size-4 mr-1" /> Seed Data
        </Button>
        <div className="ml-auto text-sm text-muted-foreground">
          {total} user{total !== 1 ? 's' : ''} total
        </div>
      </div>

      {/* Bulk Actions Bar */}
      {selectedUsers.size > 0 && (
        <Card className="border-emerald-200 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/20">
          <CardContent className="p-3 flex flex-wrap items-center gap-3">
            <span className="text-sm font-medium">{selectedUsers.size} selected</span>
            <Button variant="ghost" size="sm" onClick={() => setSelectedUsers(new Set())}>
              <X className="size-4 mr-1" /> Clear
            </Button>
            <Select value={bulkAction} onValueChange={setBulkAction}>
              <SelectTrigger className="w-[150px] h-8">
                <SelectValue placeholder="Bulk action..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="activate">Activate</SelectItem>
                <SelectItem value="suspend">Suspend</SelectItem>
                <SelectItem value="delete">Delete</SelectItem>
                <SelectItem value="assign-role">Assign Role</SelectItem>
              </SelectContent>
            </Select>
            {bulkAction === 'assign-role' && (
              <Select value={bulkRole} onValueChange={setBulkRole}>
                <SelectTrigger className="w-[150px] h-8">
                  <SelectValue placeholder="Select role..." />
                </SelectTrigger>
                <SelectContent>
                  {ROLES.map(r => (
                    <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            <Button size="sm" onClick={handleBulkAction} disabled={bulkLoading || !bulkAction}>
              {bulkLoading ? <Loader2 className="size-4 animate-spin mr-1" /> : 'Apply'}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Users Table */}
      <Card>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-10">
                  <Checkbox
                    checked={users.length > 0 && selectedUsers.size === users.length}
                    onCheckedChange={toggleSelectAll}
                  />
                </TableHead>
                <TableHead className="cursor-pointer" onClick={() => toggleSort('name')}>
                  <span className="flex items-center gap-1">Name / Email <ArrowUpDown className="size-3" /></span>
                </TableHead>
                <TableHead>Role</TableHead>
                <TableHead className="hidden md:table-cell">Company</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="hidden lg:table-cell cursor-pointer" onClick={() => toggleSort('lastLoginAt')}>
                  <span className="flex items-center gap-1">Last Login <ArrowUpDown className="size-3" /></span>
                </TableHead>
                <TableHead className="w-24">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="size-4" /></TableCell>
                    <TableCell><Skeleton className="h-10 w-48" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                    <TableCell className="hidden md:table-cell"><Skeleton className="h-5 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-16" /></TableCell>
                    <TableCell className="hidden lg:table-cell"><Skeleton className="h-5 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-8 w-20" /></TableCell>
                  </TableRow>
                ))
              ) : users.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-12">
                    <Users className="size-8 mx-auto mb-2 text-muted-foreground" />
                    <p className="text-muted-foreground">No users found</p>
                    <Button variant="link" size="sm" onClick={openCreateDialog}>
                      Create your first user
                    </Button>
                  </TableCell>
                </TableRow>
              ) : (
                users.map((user) => (
                  <TableRow key={user.id} className={selectedUsers.has(user.id) ? 'bg-emerald-50/50 dark:bg-emerald-950/10' : ''}>
                    <TableCell>
                      <Checkbox
                        checked={selectedUsers.has(user.id)}
                        onCheckedChange={() => toggleSelectUser(user.id)}
                      />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="size-9">
                          <AvatarImage src={user.avatar || undefined} />
                          <AvatarFallback className="text-xs">
                            {getInitials(user.name, user.email)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">{user.name || '—'}</p>
                          <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="text-[11px]">
                        {ROLE_LABELS[user.role] || user.role}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden md:table-cell text-sm text-muted-foreground truncate max-w-[150px]">
                      {user.company || '—'}
                    </TableCell>
                    <TableCell>
                      <Badge className={`text-[11px] ${getStatusColor(user.status)}`} variant="secondary">
                        {user.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">
                      {user.lastLoginAt ? timeAgo(user.lastLoginAt) : 'Never'}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button variant="ghost" size="icon" className="size-7" onClick={() => openViewDialog(user)}>
                                <Eye className="size-3.5" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>View Profile</TooltipContent>
                          </Tooltip>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button variant="ghost" size="icon" className="size-7" onClick={() => openEditDialog(user)}>
                                <Pencil className="size-3.5" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>Edit</TooltipContent>
                          </Tooltip>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button variant="ghost" size="icon" className="size-7" onClick={() => handleToggleStatus(user)}>
                                {user.status === 'active' ? <Ban className="size-3.5" /> : <CheckCircle className="size-3.5" />}
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>{user.status === 'active' ? 'Suspend' : 'Activate'}</TooltipContent>
                          </Tooltip>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button variant="ghost" size="icon" className="size-7 text-destructive hover:text-destructive" onClick={() => openDeleteDialog(user)}>
                                <Trash2 className="size-3.5" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>Delete</TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>
              <ChevronLeft className="size-4" /> Previous
            </Button>
            <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
              Next <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Create User Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create New User</DialogTitle>
            <DialogDescription>Add a new user to the system</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="create-name">Name *</Label>
                <Input id="create-name" value={formName} onChange={(e) => setFormName(e.target.value)} placeholder="Full name" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="create-email">Email *</Label>
                <Input id="create-email" type="email" value={formEmail} onChange={(e) => setFormEmail(e.target.value)} placeholder="user@example.com" />
              </div>
            </div>
            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="create-password">Password *</Label>
                <Input id="create-password" type="password" value={formPassword} onChange={(e) => setFormPassword(e.target.value)} placeholder="Min 6 characters" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="create-phone">Phone</Label>
                <Input id="create-phone" value={formPhone} onChange={(e) => setFormPhone(e.target.value)} placeholder="+880..." />
              </div>
            </div>
            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="create-role">Role</Label>
                <Select value={formRole} onValueChange={setFormRole}>
                  <SelectTrigger id="create-role"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {ROLES.map(r => <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="create-status">Status</Label>
                <Select value={formStatus} onValueChange={setFormStatus}>
                  <SelectTrigger id="create-status"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {STATUSES.map(s => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="create-company">Company</Label>
                <Input id="create-company" value={formCompany} onChange={(e) => setFormCompany(e.target.value)} placeholder="Company name" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="create-jobTitle">Job Title</Label>
                <Input id="create-jobTitle" value={formJobTitle} onChange={(e) => setFormJobTitle(e.target.value)} placeholder="Job title" />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="create-department">Department</Label>
              <Input id="create-department" value={formDepartment} onChange={(e) => setFormDepartment(e.target.value)} placeholder="Department" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="create-bio">Bio</Label>
              <Textarea id="create-bio" value={formBio} onChange={(e) => setFormBio(e.target.value)} placeholder="Short bio..." rows={3} />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate} disabled={saving}>
              {saving ? <Loader2 className="size-4 animate-spin mr-1" /> : <Plus className="size-4 mr-1" />} Create
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit User Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit User</DialogTitle>
            <DialogDescription>Update user information</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="edit-name">Name</Label>
                <Input id="edit-name" value={formName} onChange={(e) => setFormName(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-email">Email</Label>
                <Input id="edit-email" type="email" value={formEmail} onChange={(e) => setFormEmail(e.target.value)} />
              </div>
            </div>
            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="edit-password">New Password</Label>
                <Input id="edit-password" type="password" value={formPassword} onChange={(e) => setFormPassword(e.target.value)} placeholder="Leave blank to keep current" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-phone">Phone</Label>
                <Input id="edit-phone" value={formPhone} onChange={(e) => setFormPhone(e.target.value)} />
              </div>
            </div>
            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="edit-role">Role</Label>
                <Select value={formRole} onValueChange={setFormRole}>
                  <SelectTrigger id="edit-role"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {ROLES.map(r => <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-status">Status</Label>
                <Select value={formStatus} onValueChange={setFormStatus}>
                  <SelectTrigger id="edit-status"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {STATUSES.map(s => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="edit-company">Company</Label>
                <Input id="edit-company" value={formCompany} onChange={(e) => setFormCompany(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-jobTitle">Job Title</Label>
                <Input id="edit-jobTitle" value={formJobTitle} onChange={(e) => setFormJobTitle(e.target.value)} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-department">Department</Label>
              <Input id="edit-department" value={formDepartment} onChange={(e) => setFormDepartment(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-bio">Bio</Label>
              <Textarea id="edit-bio" value={formBio} onChange={(e) => setFormBio(e.target.value)} rows={3} />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button onClick={handleEdit} disabled={saving}>
              {saving ? <Loader2 className="size-4 animate-spin mr-1" /> : <Pencil className="size-4 mr-1" />} Update
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* View User Profile Dialog */}
      <Dialog open={viewOpen} onOpenChange={setViewOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>User Profile</DialogTitle>
            <DialogDescription>Detailed user information</DialogDescription>
          </DialogHeader>
          {viewUser && (
            <div className="space-y-6 py-2">
              {/* Header */}
              <div className="flex items-center gap-4">
                <Avatar className="size-16">
                  <AvatarImage src={viewUser.avatar || undefined} />
                  <AvatarFallback className="text-lg">
                    {getInitials(viewUser.name, viewUser.email)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-semibold">{viewUser.name || '—'}</h3>
                  <p className="text-sm text-muted-foreground">{viewUser.email}</p>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    <Badge className={getStatusColor(viewUser.status)} variant="secondary">
                      {viewUser.status}
                    </Badge>
                    <Badge variant="outline">
                      {ROLE_LABELS[viewUser.role] || viewUser.role}
                    </Badge>
                    {viewUser.twoFactorEnabled && (
                      <Badge variant="secondary" className="bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">
                        <Key className="size-3 mr-1" /> 2FA
                      </Badge>
                    )}
                    {viewUser.emailVerifiedAt && (
                      <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                        Verified
                      </Badge>
                    )}
                  </div>
                </div>
              </div>

              {/* Contact Info */}
              <div className="grid gap-3 grid-cols-1 sm:grid-cols-2">
                {viewUser.phone && (
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="size-4 text-muted-foreground" />
                    <span>{viewUser.phone}</span>
                  </div>
                )}
                {viewUser.company && (
                  <div className="flex items-center gap-2 text-sm">
                    <Building2 className="size-4 text-muted-foreground" />
                    <span>{viewUser.company}</span>
                  </div>
                )}
                {viewUser.jobTitle && (
                  <div className="flex items-center gap-2 text-sm">
                    <Briefcase className="size-4 text-muted-foreground" />
                    <span>{viewUser.jobTitle}</span>
                  </div>
                )}
                {viewUser.department && (
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin className="size-4 text-muted-foreground" />
                    <span>{viewUser.department}</span>
                  </div>
                )}
              </div>

              {/* Roles */}
              {viewUser.userRoles && viewUser.userRoles.length > 0 && (
                <div>
                  <h4 className="text-sm font-medium mb-2 flex items-center gap-1">
                    <Shield className="size-4" /> Assigned Roles
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {viewUser.userRoles.map((ur) => (
                      <Badge key={ur.id} variant="outline" style={{ borderColor: ur.role.color, color: ur.role.color }}>
                        {ur.role.label}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Login Activity */}
              <div>
                <h4 className="text-sm font-medium mb-2 flex items-center gap-1">
                  <Clock className="size-4" /> Login Activity
                </h4>
                <div className="grid gap-2 grid-cols-1 sm:grid-cols-2 bg-muted/30 rounded-lg p-3">
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="size-4 text-muted-foreground" />
                    <span className="text-muted-foreground">Last Login:</span>
                    <span>{viewUser.lastLoginAt ? formatDate(viewUser.lastLoginAt) : 'Never'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Globe className="size-4 text-muted-foreground" />
                    <span className="text-muted-foreground">IP:</span>
                    <span>{viewUser.lastLoginIp || '—'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Monitor className="size-4 text-muted-foreground" />
                    <span className="text-muted-foreground">Device:</span>
                    <span>{viewUser.lastLoginDevice || '—'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Users className="size-4 text-muted-foreground" />
                    <span className="text-muted-foreground">Login Count:</span>
                    <span>{viewUser.loginCount}</span>
                  </div>
                </div>
              </div>

              {/* Account Details */}
              <div className="grid gap-2 grid-cols-1 sm:grid-cols-2 text-sm">
                <div><span className="text-muted-foreground">Created:</span> {formatDate(viewUser.createdAt)}</div>
                <div><span className="text-muted-foreground">Updated:</span> {formatDate(viewUser.updatedAt)}</div>
                {viewUser.emailVerifiedAt && (
                  <div><span className="text-muted-foreground">Email Verified:</span> {formatDate(viewUser.emailVerifiedAt)}</div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Delete User</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete &ldquo;{selectedUser?.name || selectedUser?.email}&rdquo;?
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <p className="text-sm text-muted-foreground">
              Soft delete will suspend the user. Hard delete will permanently remove the user and all their data.
            </p>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={() => handleDelete(true)} disabled={saving}>
              {saving ? <Loader2 className="size-4 animate-spin mr-1" /> : <Trash2 className="size-4 mr-1" />} Hard Delete
            </Button>
            <Button variant="secondary" onClick={() => handleDelete(false)} disabled={saving}>
              {saving ? <Loader2 className="size-4 animate-spin mr-1" /> : <Ban className="size-4 mr-1" />} Soft Delete
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
