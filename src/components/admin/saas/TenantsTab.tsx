'use client';

import { Plus, Search, Eye, Ban, CheckCircle2, MoreHorizontal, Building2 } from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatDate, formatPriceShort } from '@/lib/utils-ecommerce';
import type { TenantItem } from './types';

interface TenantsTabProps {
  tenants: TenantItem[];
  loading: boolean;
  onRefresh: () => void;
}

export default function TenantsTab({ tenants, loading, onRefresh }: TenantsTabProps) {
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedTenant, setSelectedTenant] = useState<TenantItem | null>(null);
  const [editingTenant, setEditingTenant] = useState<TenantItem | null>(null);

  // Form state
  const [formName, setFormName] = useState('');
  const [formSubdomain, setFormSubdomain] = useState('');
  const [formDomain, setFormDomain] = useState('');
  const [formPlan, setFormPlan] = useState('free');
  const [formOwnerEmail, setFormOwnerEmail] = useState('');
  const [formOwnerName, setFormOwnerName] = useState('');

  const filtered = tenants.filter(t =>
    t.name.toLowerCase().includes(search.toLowerCase()) ||
    t.subdomain.toLowerCase().includes(search.toLowerCase()) ||
    t.ownerEmail.toLowerCase().includes(search.toLowerCase())
  );

  const openCreate = () => {
    setEditingTenant(null);
    setFormName('');
    setFormSubdomain('');
    setFormDomain('');
    setFormPlan('free');
    setFormOwnerEmail('');
    setFormOwnerName('');
    setDialogOpen(true);
  };

  const openEdit = (tenant: TenantItem) => {
    setEditingTenant(tenant);
    setFormName(tenant.name);
    setFormSubdomain(tenant.subdomain);
    setFormDomain(tenant.customDomain || '');
    setFormPlan(tenant.plan);
    setFormOwnerEmail(tenant.ownerEmail);
    setFormOwnerName(tenant.ownerName || '');
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!formName || !formSubdomain || !formOwnerEmail) {
      toast.error('Name, subdomain, and owner email are required');
      return;
    }
    try {
      const payload = {
        name: formName,
        slug: formSubdomain.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        subdomain: formSubdomain,
        customDomain: formDomain || null,
        plan: formPlan,
        ownerEmail: formOwnerEmail,
        ownerName: formOwnerName || null,
      };
      const url = editingTenant ? `/api/saas/tenants/${editingTenant.id}` : '/api/saas/tenants';
      const method = editingTenant ? 'PUT' : 'POST';
      const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      if (res.ok) {
        toast.success(editingTenant ? 'Tenant updated' : 'Tenant created');
        setDialogOpen(false);
        onRefresh();
      } else {
        toast.error('Failed to save tenant');
      }
    } catch {
      toast.error('Failed to save tenant');
    }
  };

  const handleSuspend = async (id: string) => {
    try {
      const res = await fetch(`/api/saas/tenants/${id}/suspend`, { method: 'POST' });
      if (res.ok) { toast.success('Tenant suspended'); onRefresh(); }
    } catch { toast.error('Failed to suspend'); }
  };

  const handleActivate = async (id: string) => {
    try {
      const res = await fetch(`/api/saas/tenants/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: 'active' }) });
      if (res.ok) { toast.success('Tenant activated'); onRefresh(); }
    } catch { toast.error('Failed to activate'); }
  };

  if (loading) {
    return <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16" />)}</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="relative flex-1 w-full sm:w-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search tenants..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 sm:w-[300px]" />
        </div>
        <Button onClick={openCreate} className="bg-emerald-600 hover:bg-emerald-700">
          <Plus className="h-4 w-4 mr-2" /> Create Tenant
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto max-h-[500px] overflow-y-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Domain</TableHead>
                  <TableHead>Plan</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-center">Users</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="w-[80px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-muted-foreground py-8">No tenants found</TableCell>
                  </TableRow>
                ) : (
                  filtered.map((tenant) => (
                    <TableRow key={tenant.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {tenant.logo ? <img src={tenant.logo} alt="" className="h-6 w-6 rounded" /> : <Building2 className="h-4 w-4 text-muted-foreground" />}
                          <span className="font-medium">{tenant.name}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">{tenant.subdomain}.shopbd.com</TableCell>
                      <TableCell><Badge variant="secondary" className="text-xs capitalize">{tenant.plan}</Badge></TableCell>
                      <TableCell>
                        <Badge variant={tenant.status === 'active' ? 'default' : tenant.status === 'suspended' ? 'destructive' : 'outline'} className="text-xs">
                          {tenant.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center">{tenant.userCount}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{formatDate(tenant.createdAt)}</TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => { setSelectedTenant(tenant); setDetailOpen(true); }}>
                              <Eye className="h-4 w-4 mr-2" /> View Detail
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => openEdit(tenant)}>
                              <Building2 className="h-4 w-4 mr-2" /> Edit
                            </DropdownMenuItem>
                            {tenant.status === 'active' ? (
                              <DropdownMenuItem onClick={() => handleSuspend(tenant.id)} className="text-red-600">
                                <Ban className="h-4 w-4 mr-2" /> Suspend
                              </DropdownMenuItem>
                            ) : (
                              <DropdownMenuItem onClick={() => handleActivate(tenant.id)}>
                                <CheckCircle2 className="h-4 w-4 mr-2" /> Activate
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingTenant ? 'Edit Tenant' : 'Create Tenant'}</DialogTitle>
            <DialogDescription>{editingTenant ? 'Update tenant details' : 'Add a new tenant'}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Name</Label>
                <Input value={formName} onChange={(e) => setFormName(e.target.value)} placeholder="Tenant name" />
              </div>
              <div className="space-y-2">
                <Label>Subdomain</Label>
                <Input value={formSubdomain} onChange={(e) => setFormSubdomain(e.target.value)} placeholder="tenant" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Custom Domain</Label>
              <Input value={formDomain} onChange={(e) => setFormDomain(e.target.value)} placeholder="www.example.com" />
            </div>
            <div className="space-y-2">
              <Label>Plan</Label>
              <Select value={formPlan} onValueChange={setFormPlan}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="free">Free</SelectItem>
                  <SelectItem value="starter">Starter</SelectItem>
                  <SelectItem value="professional">Professional</SelectItem>
                  <SelectItem value="business">Business</SelectItem>
                  <SelectItem value="enterprise">Enterprise</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Owner Email</Label>
                <Input value={formOwnerEmail} onChange={(e) => setFormOwnerEmail(e.target.value)} placeholder="owner@example.com" />
              </div>
              <div className="space-y-2">
                <Label>Owner Name</Label>
                <Input value={formOwnerName} onChange={(e) => setFormOwnerName(e.target.value)} placeholder="Owner name" />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleSave} className="bg-emerald-600 hover:bg-emerald-700">{editingTenant ? 'Update' : 'Create'}</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Detail View */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{selectedTenant?.name}</DialogTitle>
            <DialogDescription>Tenant details and configuration</DialogDescription>
          </DialogHeader>
          {selectedTenant && (
            <div className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-3">
                  <div>
                    <p className="text-xs text-muted-foreground">Subdomain</p>
                    <p className="text-sm font-medium">{selectedTenant.subdomain}.shopbd.com</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Custom Domain</p>
                    <p className="text-sm font-medium">{selectedTenant.customDomain || 'Not configured'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Plan</p>
                    <Badge variant="secondary" className="capitalize">{selectedTenant.plan}</Badge>
                  </div>
                </div>
                <div className="space-y-3">
                  <div>
                    <p className="text-xs text-muted-foreground">Status</p>
                    <Badge variant={selectedTenant.status === 'active' ? 'default' : 'destructive'}>{selectedTenant.status}</Badge>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Users</p>
                    <p className="text-sm font-medium">{selectedTenant.userCount}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Owner</p>
                    <p className="text-sm font-medium">{selectedTenant.ownerName || selectedTenant.ownerEmail}</p>
                    <p className="text-xs text-muted-foreground">{selectedTenant.ownerEmail}</p>
                  </div>
                </div>
              </div>
              <Separator />
              <div>
                <p className="text-xs text-muted-foreground mb-2">Subscription</p>
                <div className="p-3 rounded-lg border">
                  <p className="text-sm font-medium capitalize">{selectedTenant.plan} Plan</p>
                  <p className="text-xs text-muted-foreground">Active · Renews on {formatDate(new Date(Date.now() + 30 * 86400000).toISOString())}</p>
                </div>
              </div>
              <div className="flex gap-2">
                {selectedTenant.status === 'active' ? (
                  <Button variant="destructive" size="sm" onClick={() => { handleSuspend(selectedTenant.id); setDetailOpen(false); }}>
                    <Ban className="h-4 w-4 mr-1" /> Suspend
                  </Button>
                ) : (
                  <Button size="sm" onClick={() => { handleActivate(selectedTenant.id); setDetailOpen(false); }} className="bg-emerald-600 hover:bg-emerald-700">
                    <CheckCircle2 className="h-4 w-4 mr-1" /> Activate
                  </Button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
