'use client';

import {
  Store, Search, Filter, MoreHorizontal, CheckCircle, XCircle, Eye,
  Edit, Star, Package, TrendingUp, ChevronLeft, ChevronRight,
  Plus, BadgeCheck, Banknote, BarChart3, Trash2, Shield,
} from 'lucide-react';
import React, { useEffect, useState, useCallback } from 'react';
import { toast } from 'sonner';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { formatPriceShort, getStatusColor } from '@/lib/utils-ecommerce';
import { useUIStore } from '@/stores/ui-store';
import { CommissionSystem } from './vendors/CommissionSystem';
import { VENDOR_STATUS_OPTIONS } from './vendors/types';
import { VendorAnalytics } from './vendors/VendorAnalytics';
import { VendorDetailView } from './vendors/VendorDetailView';
import { VendorOnboardingDialog } from './vendors/VendorOnboardingDialog';
import { VendorPayouts } from './vendors/VendorPayouts';
import type { VendorWithUser, VendorTab } from './vendors/types';

type SortField = 'storeName' | 'totalSales' | 'totalProducts' | 'commissionRate' | 'rating' | 'createdAt';
type SortOrder = 'asc' | 'desc';

export function AdminVendors() {
  const { adminSection, setAdminSection } = useUIStore();

  // Tab sync
  const activeTab: VendorTab = (() => {
    if (adminSection === 'vendors-commissions') return 'commissions';
    if (adminSection === 'vendors-payouts') return 'payouts';
    if (adminSection === 'vendors-analytics') return 'analytics';
    return 'all';
  })();

  function setActiveTab(tab: VendorTab) {
    const sectionMap: Record<VendorTab, string> = {
      all: 'vendors-all',
      commissions: 'vendors-commissions',
      payouts: 'vendors-payouts',
      analytics: 'vendors-analytics',
    };
    setAdminSection(sectionMap[tab] as any);
  }

  // All Vendors tab state
  const [vendors, setVendors] = useState<VendorWithUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [verificationFilter, setVerificationFilter] = useState('all');
  const [sortField, setSortField] = useState<SortField>('createdAt');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 10;

  // Detail view
  const [selectedVendorId, setSelectedVendorId] = useState<string | null>(null);

  // Onboarding dialog
  const [onboardingOpen, setOnboardingOpen] = useState(false);

  // Delete confirm
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteVendorId, setDeleteVendorId] = useState<string | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Commission edit dialog
  const [editCommissionOpen, setEditCommissionOpen] = useState(false);
  const [editVendor, setEditVendor] = useState<VendorWithUser | null>(null);
  const [commissionRate, setCommissionRate] = useState('');
  const [commissionLoading, setCommissionLoading] = useState(false);

  // Status action dialog
  const [statusActionOpen, setStatusActionOpen] = useState(false);
  const [statusVendor, setStatusVendor] = useState<VendorWithUser | null>(null);
  const [statusAction, setStatusAction] = useState<string>('');
  const [statusNotes, setStatusNotes] = useState('');
  const [statusLoading, setStatusLoading] = useState(false);

  const fetchVendors = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        sort: sortField,
        order: sortOrder,
        ...(search && { search }),
        ...(statusFilter !== 'all' && { status: statusFilter }),
      });
      const res = await fetch(`/api/vendors?${params}`);
      if (res.ok) {
        const json = await res.json();
        let data: VendorWithUser[] = json.data || [];
        // Client-side verification filter
        if (verificationFilter === 'verified') {
          data = data.filter((v) => v.verifiedAt !== null);
        } else if (verificationFilter === 'unverified') {
          data = data.filter((v) => v.verifiedAt === null);
        }
        setVendors(data);
        setTotal(json.pagination?.total || 0);
      }
    } catch (error) {
      console.error('Failed to fetch vendors:', error);
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, sortField, sortOrder, verificationFilter]);

  useEffect(() => {
    if (activeTab === 'all' && !selectedVendorId) {
      fetchVendors();
    }
  }, [activeTab, selectedVendorId, fetchVendors]);

  async function handleDeleteVendor() {
    if (!deleteVendorId) return;
    setDeleteLoading(true);
    try {
      const res = await fetch(`/api/vendors/${deleteVendorId}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success('Vendor suspended successfully');
        setDeleteOpen(false);
        fetchVendors();
      } else {
        toast.error('Failed to delete vendor');
      }
    } catch {
      toast.error('Failed to delete vendor');
    } finally {
      setDeleteLoading(false);
    }
  }

  async function handleUpdateCommission() {
    if (!editVendor || !commissionRate) return;
    setCommissionLoading(true);
    try {
      const res = await fetch(`/api/vendors/${editVendor.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ commissionRate: parseFloat(commissionRate) }),
      });
      if (res.ok) {
        toast.success('Commission rate updated');
        setEditCommissionOpen(false);
        fetchVendors();
      } else {
        toast.error('Failed to update commission');
      }
    } catch {
      toast.error('Failed to update commission');
    } finally {
      setCommissionLoading(false);
    }
  }

  async function handleStatusAction() {
    if (!statusVendor || !statusAction) return;
    setStatusLoading(true);
    try {
      const res = await fetch(`/api/vendors/${statusVendor.id}/approve`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: statusAction }),
      });
      if (res.ok) {
        toast.success(`Vendor ${statusAction} successfully`);
        setStatusActionOpen(false);
        setStatusNotes('');
        fetchVendors();
      } else {
        toast.error('Failed to update vendor status');
      }
    } catch {
      toast.error('Failed to update vendor status');
    } finally {
      setStatusLoading(false);
    }
  }

  function handleSort(field: SortField) {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
    setPage(1);
  }

  const totalPages = Math.ceil(total / limit);

  const statCards = [
    {
      title: 'Total Vendors',
      value: total.toString(),
      icon: Store,
      gradient: 'from-emerald-500 to-emerald-600',
      bgLight: 'bg-emerald-50 dark:bg-emerald-950/30',
      textColor: 'text-emerald-600',
    },
    {
      title: 'Active',
      value: vendors.filter((v) => ['approved', 'verified'].includes(v.status)).length.toString(),
      icon: CheckCircle,
      gradient: 'from-teal-500 to-teal-600',
      bgLight: 'bg-teal-50 dark:bg-teal-950/30',
      textColor: 'text-teal-600',
    },
    {
      title: 'Pending',
      value: vendors.filter((v) => v.status === 'pending').length.toString(),
      icon: Filter,
      gradient: 'from-amber-500 to-amber-600',
      bgLight: 'bg-amber-50 dark:bg-amber-950/30',
      textColor: 'text-amber-600',
    },
    {
      title: 'Total Sales',
      value: formatPriceShort(vendors.reduce((sum, v) => sum + v.totalSales, 0)),
      icon: TrendingUp,
      gradient: 'from-rose-500 to-rose-600',
      bgLight: 'bg-rose-50 dark:bg-rose-950/30',
      textColor: 'text-rose-600',
    },
  ];

  const tabs = [
    { id: 'all' as VendorTab, label: 'All Vendors', icon: Store },
    { id: 'commissions' as VendorTab, label: 'Commissions', icon: Banknote },
    { id: 'payouts' as VendorTab, label: 'Payouts', icon: Banknote },
    { id: 'analytics' as VendorTab, label: 'Analytics', icon: BarChart3 },
  ];

  // Sort icon helper
  function SortIcon({ field }: { field: SortField }) {
    if (sortField !== field) return null;
    return <span className="ml-1 text-xs">{sortOrder === 'asc' ? '↑' : '↓'}</span>;
  }

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Vendor Management</h1>
          <p className="text-muted-foreground">Manage marketplace vendors, commissions & payouts</p>
        </div>
        {activeTab === 'all' && (
          <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setOnboardingOpen(true)}>
            <Plus className="mr-1.5 size-4" />
            Add Vendor
          </Button>
        )}
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-1 border-b overflow-x-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? 'border-b-2 border-emerald-600 text-emerald-600'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
              onClick={() => setActiveTab(tab.id)}
            >
              <Icon className="size-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* All Vendors Tab */}
      {activeTab === 'all' && !selectedVendorId && (
        <>
          {/* Stats Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {statCards.map((card) => {
              const Icon = card.icon;
              return (
                <Card key={card.title} className="relative overflow-hidden">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="space-y-2">
                        <p className="text-sm font-medium text-muted-foreground">{card.title}</p>
                        <p className="text-2xl font-bold">{card.value}</p>
                      </div>
                      <div className={`flex size-12 items-center justify-center rounded-xl ${card.bgLight}`}>
                        <Icon className={`size-6 ${card.textColor}`} />
                      </div>
                    </div>
                  </CardContent>
                  <div className={`absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r ${card.gradient}`} />
                </Card>
              );
            })}
          </div>

          {/* Filters */}
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
                  <Input
                    placeholder="Search vendors by name, phone, address..."
                    value={search}
                    onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                    className="pl-9"
                  />
                </div>
                <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setPage(1); }}>
                  <SelectTrigger className="w-full sm:w-[160px]">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    {VENDOR_STATUS_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={verificationFilter} onValueChange={(v) => { setVerificationFilter(v); setPage(1); }}>
                  <SelectTrigger className="w-full sm:w-[160px]">
                    <SelectValue placeholder="Verification" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Verification</SelectItem>
                    <SelectItem value="verified">Verified</SelectItem>
                    <SelectItem value="unverified">Unverified</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Vendors Table */}
          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="cursor-pointer select-none" onClick={() => handleSort('storeName')}>
                        Vendor <SortIcon field="storeName" />
                      </TableHead>
                      <TableHead>Owner</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="cursor-pointer select-none" onClick={() => handleSort('totalProducts')}>
                        Products <SortIcon field="totalProducts" />
                      </TableHead>
                      <TableHead className="cursor-pointer select-none" onClick={() => handleSort('totalSales')}>
                        Sales <SortIcon field="totalSales" />
                      </TableHead>
                      <TableHead className="cursor-pointer select-none" onClick={() => handleSort('rating')}>
                        Rating <SortIcon field="rating" />
                      </TableHead>
                      <TableHead className="cursor-pointer select-none" onClick={() => handleSort('commissionRate')}>
                        Commission <SortIcon field="commissionRate" />
                      </TableHead>
                      <TableHead className="w-[50px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loading ? (
                      Array.from({ length: 5 }).map((_, i) => (
                        <TableRow key={i}>
                          {Array.from({ length: 8 }).map((_, j) => (
                            <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>
                          ))}
                        </TableRow>
                      ))
                    ) : vendors.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                          <Store className="mx-auto mb-2 size-8 text-muted-foreground/50" />
                          <p className="font-medium">No vendors found</p>
                          <p className="text-sm">Try adjusting your filters or add a new vendor</p>
                        </TableCell>
                      </TableRow>
                    ) : (
                      vendors.map((vendor) => (
                        <TableRow
                          key={vendor.id}
                          className="cursor-pointer hover:bg-muted/50"
                          onClick={() => setSelectedVendorId(vendor.id)}
                        >
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Avatar className="size-9">
                                {vendor.logo && <AvatarImage src={vendor.logo} alt={vendor.storeName} />}
                                <AvatarFallback className="bg-emerald-100 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 text-xs">
                                  {vendor.storeName?.charAt(0) || 'V'}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <div className="flex items-center gap-1.5">
                                  <p className="font-medium text-sm">{vendor.storeName}</p>
                                  {vendor.verifiedAt && (
                                    <BadgeCheck className="size-3.5 text-emerald-500" />
                                  )}
                                </div>
                                <p className="text-xs text-muted-foreground">{vendor.phone || 'No phone'}</p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div>
                              <p className="text-sm">{vendor.user?.name || '—'}</p>
                              <p className="text-xs text-muted-foreground">{vendor.user?.email || ''}</p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary" className={`text-xs capitalize ${getStatusColor(vendor.status)}`}>
                              {vendor.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-sm">
                            <div className="flex items-center gap-1">
                              <Package className="size-3.5 text-muted-foreground" />
                              {vendor.totalProducts}
                            </div>
                          </TableCell>
                          <TableCell className="text-sm font-medium">
                            {formatPriceShort(vendor.totalSales)}
                          </TableCell>
                          <TableCell className="text-sm">
                            <div className="flex items-center gap-1">
                              <Star className="size-3.5 fill-amber-400 text-amber-400" />
                              {vendor.rating.toFixed(1)}
                            </div>
                          </TableCell>
                          <TableCell className="text-sm">
                            <span className="font-mono">{vendor.commissionRate}%</span>
                          </TableCell>
                          <TableCell onClick={(e) => e.stopPropagation()}>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="size-8">
                                  <MoreHorizontal className="size-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem
                                  className="cursor-pointer"
                                  onClick={() => setSelectedVendorId(vendor.id)}
                                >
                                  <Eye className="mr-2 size-4" />
                                  View Details
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  className="cursor-pointer"
                                  onClick={() => {
                                    setEditVendor(vendor);
                                    setCommissionRate(vendor.commissionRate.toString());
                                    setEditCommissionOpen(true);
                                  }}
                                >
                                  <Edit className="mr-2 size-4" />
                                  Edit Commission
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                {(vendor.status === 'pending' || vendor.status === 'rejected') && (
                                  <DropdownMenuItem
                                    className="cursor-pointer text-emerald-600"
                                    onClick={() => {
                                      setStatusVendor(vendor);
                                      setStatusAction('approved');
                                      setStatusActionOpen(true);
                                    }}
                                  >
                                    <CheckCircle className="mr-2 size-4" />
                                    Approve
                                  </DropdownMenuItem>
                                )}
                                {['approved', 'verified', 'pending'].includes(vendor.status) && (
                                  <DropdownMenuItem
                                    className="cursor-pointer text-amber-600"
                                    onClick={() => {
                                      setStatusVendor(vendor);
                                      setStatusAction('suspended');
                                      setStatusActionOpen(true);
                                    }}
                                  >
                                    <Shield className="mr-2 size-4" />
                                    Suspend
                                  </DropdownMenuItem>
                                )}
                                {vendor.status === 'approved' && (
                                  <DropdownMenuItem
                                    className="cursor-pointer text-emerald-600"
                                    onClick={() => {
                                      setStatusVendor(vendor);
                                      setStatusAction('verified');
                                      setStatusActionOpen(true);
                                    }}
                                  >
                                    <BadgeCheck className="mr-2 size-4" />
                                    Verify
                                  </DropdownMenuItem>
                                )}
                                {vendor.status === 'suspended' && (
                                  <DropdownMenuItem
                                    className="cursor-pointer text-emerald-600"
                                    onClick={() => {
                                      setStatusVendor(vendor);
                                      setStatusAction('approved');
                                      setStatusActionOpen(true);
                                    }}
                                  >
                                    <CheckCircle className="mr-2 size-4" />
                                    Reactivate
                                  </DropdownMenuItem>
                                )}
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  className="cursor-pointer text-red-600"
                                  onClick={() => {
                                    setDeleteVendorId(vendor.id);
                                    setDeleteOpen(true);
                                  }}
                                >
                                  <Trash2 className="mr-2 size-4" />
                                  Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between px-4 py-3 border-t">
                  <p className="text-sm text-muted-foreground">
                    Showing {(page - 1) * limit + 1} to {Math.min(page * limit, total)} of {total}
                  </p>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      className="size-8"
                      disabled={page <= 1}
                      onClick={() => setPage(page - 1)}
                    >
                      <ChevronLeft className="size-4" />
                    </Button>
                    <span className="text-sm font-medium">{page} / {totalPages}</span>
                    <Button
                      variant="outline"
                      size="icon"
                      className="size-8"
                      disabled={page >= totalPages}
                      onClick={() => setPage(page + 1)}
                    >
                      <ChevronRight className="size-4" />
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}

      {/* Vendor Detail View */}
      {activeTab === 'all' && selectedVendorId && (
        <VendorDetailView
          vendorId={selectedVendorId}
          onBack={() => setSelectedVendorId(null)}
        />
      )}

      {/* Commissions Tab */}
      {activeTab === 'commissions' && <CommissionSystem />}

      {/* Payouts Tab */}
      {activeTab === 'payouts' && <VendorPayouts />}

      {/* Analytics Tab */}
      {activeTab === 'analytics' && <VendorAnalytics />}

      {/* Onboarding Dialog */}
      <VendorOnboardingDialog
        open={onboardingOpen}
        onOpenChange={setOnboardingOpen}
        onSuccess={fetchVendors}
      />

      {/* Delete Confirm Dialog */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete Vendor</DialogTitle>
            <DialogDescription>
              This will suspend the vendor account. This action can be reversed from the vendor settings.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>Cancel</Button>
            <Button variant="destructive" disabled={deleteLoading} onClick={handleDeleteVendor}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Commission Dialog */}
      <Dialog open={editCommissionOpen} onOpenChange={setEditCommissionOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Edit Commission Rate</DialogTitle>
            <DialogDescription>Set commission rate for {editVendor?.storeName}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Commission Rate (%)</Label>
              <Input
                type="number"
                min="0"
                max="100"
                step="0.5"
                value={commissionRate}
                onChange={(e) => setCommissionRate(e.target.value)}
                placeholder="e.g., 10"
              />
              <p className="text-xs text-muted-foreground">Current: {editVendor?.commissionRate}%</p>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setEditCommissionOpen(false)}>Cancel</Button>
              <Button className="bg-emerald-600 hover:bg-emerald-700" disabled={commissionLoading} onClick={handleUpdateCommission}>Save</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Status Action Dialog */}
      <Dialog open={statusActionOpen} onOpenChange={setStatusActionOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>
              {statusAction === 'approved' && 'Approve Vendor'}
              {statusAction === 'verified' && 'Verify Vendor'}
              {statusAction === 'suspended' && 'Suspend Vendor'}
              {statusAction === 'rejected' && 'Reject Vendor'}
            </DialogTitle>
            <DialogDescription>
              {statusVendor && `Confirm action for ${statusVendor.storeName}`}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Notes (optional)</Label>
              <Textarea
                placeholder="Add a note..."
                value={statusNotes}
                onChange={(e) => setStatusNotes(e.target.value)}
                rows={2}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => { setStatusActionOpen(false); setStatusNotes(''); }}>Cancel</Button>
              <Button
                className={statusAction === 'suspended' || statusAction === 'rejected' ? 'bg-red-600 hover:bg-red-700' : 'bg-emerald-600 hover:bg-emerald-700'}
                disabled={statusLoading}
                onClick={handleStatusAction}
              >
                {statusAction === 'approved' && <CheckCircle className="mr-1.5 size-4" />}
                {statusAction === 'verified' && <BadgeCheck className="mr-1.5 size-4" />}
                {statusAction === 'suspended' && <Shield className="mr-1.5 size-4" />}
                {statusAction === 'rejected' && <XCircle className="mr-1.5 size-4" />}
                {statusAction === 'approved' && 'Approve'}
                {statusAction === 'verified' && 'Verify'}
                {statusAction === 'suspended' && 'Suspend'}
                {statusAction === 'rejected' && 'Reject'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default AdminVendors;
