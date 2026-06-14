'use client';

import {
  CheckCircle, XCircle, Clock, Eye, AlertTriangle,
  Search, FileText, Building2, CreditCard,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { formatPriceShort, formatDate, getStatusColor } from '@/lib/utils-ecommerce';
import type { VendorWithUser } from './vendors/types';

export function AdminVendorApprovals() {
  const [vendors, setVendors] = useState<VendorWithUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedVendor, setSelectedVendor] = useState<VendorWithUser | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [approvalNotes, setApprovalNotes] = useState('');
  const [processing, setProcessing] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('pending');
  const [confirmAction, setConfirmAction] = useState<'approved' | 'rejected' | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  async function fetchPendingVendors() {
    setLoading(true);
    try {
      const status = activeTab === 'pending' ? 'pending' : activeTab === 'rejected' ? 'rejected' : '';
      const res = await fetch(`/api/vendors?status=${status}&limit=50`);
      if (res.ok) {
        const json = await res.json();
        setVendors(json.data || []);
      }
    } catch (error) {
      console.error('Failed to fetch pending vendors:', error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchPendingVendors();
  }, [activeTab]);

  async function handleAction(vendorId: string, action: 'approved' | 'rejected') {
    setProcessing(vendorId);
    try {
      const body: Record<string, string> = { status: action };
      if (action === 'rejected' && rejectionReason) {
        body.reason = rejectionReason;
      }
      if (action === 'approved' && approvalNotes) {
        body.reason = approvalNotes;
      }
      const res = await fetch(`/api/vendors/${vendorId}/approve`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        toast.success(`Vendor ${action === 'approved' ? 'approved' : 'rejected'} successfully`);
        setVendors((prev) => prev.filter((v) => v.id !== vendorId));
        setDetailOpen(false);
        setConfirmOpen(false);
        setRejectionReason('');
        setApprovalNotes('');
      } else {
        toast.error('Failed to update vendor status');
      }
    } catch {
      toast.error('Failed to update vendor status');
    } finally {
      setProcessing(null);
    }
  }

  const pendingCount = vendors.filter((v) => v.status === 'pending').length;
  const needsAttention = vendors.filter((v) => !v.phone && !v.address).length;
  const completeProfile = vendors.filter((v) => v.phone && v.address && v.bankName).length;

  function getCompletenessScore(vendor: VendorWithUser): number {
    let score = 0;
    const fields = ['storeName', 'phone', 'address', 'description', 'bankName', 'bankAccount', 'nidNumber', 'tradeLicense'];
    fields.forEach((field) => {
      if ((vendor as any)[field]) score++;
    });
    return Math.round((score / fields.length) * 100);
  }

  function getCompletenessColor(score: number): string {
    if (score >= 80) return 'text-emerald-600';
    if (score >= 50) return 'text-amber-600';
    return 'text-red-600';
  }

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Vendor Approvals</h1>
          <p className="text-muted-foreground">Review and manage vendor applications</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="text-sm bg-amber-100 text-amber-800 dark:bg-amber-950/30 dark:text-amber-400">
            <Clock className="mr-1 size-3.5" />
            {pendingCount} Pending
          </Badge>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="relative overflow-hidden">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Pending Review</p>
                <p className="text-2xl font-bold text-amber-600">{pendingCount}</p>
              </div>
              <div className="flex size-12 items-center justify-center rounded-xl bg-amber-50 dark:bg-amber-950/30">
                <Clock className="size-6 text-amber-600" />
              </div>
            </div>
          </CardContent>
          <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-amber-500 to-amber-600" />
        </Card>
        <Card className="relative overflow-hidden">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Needs Attention</p>
                <p className="text-2xl font-bold text-red-600">{needsAttention}</p>
              </div>
              <div className="flex size-12 items-center justify-center rounded-xl bg-red-50 dark:bg-red-950/30">
                <AlertTriangle className="size-6 text-red-600" />
              </div>
            </div>
          </CardContent>
          <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-red-500 to-red-600" />
        </Card>
        <Card className="relative overflow-hidden">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Complete Profile</p>
                <p className="text-2xl font-bold text-emerald-600">{completeProfile}</p>
              </div>
              <div className="flex size-12 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/30">
                <CheckCircle className="size-6 text-emerald-600" />
              </div>
            </div>
          </CardContent>
          <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-emerald-500 to-emerald-600" />
        </Card>
      </div>

      {/* Tabs: Pending / Rejected */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <div className="flex items-center gap-4 mb-4">
          <TabsList>
            <TabsTrigger value="pending">
              <Clock className="mr-1.5 size-3.5" />
              Pending
            </TabsTrigger>
            <TabsTrigger value="rejected">
              <XCircle className="mr-1.5 size-3.5" />
              Rejected
            </TabsTrigger>
          </TabsList>
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
            <Input
              placeholder="Search applications..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        <TabsContent value="pending">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Pending Applications</CardTitle>
              <CardDescription>Review and approve vendor applications</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Vendor</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Completeness</TableHead>
                    <TableHead>Documents</TableHead>
                    <TableHead>Applied</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    Array.from({ length: 3 }).map((_, i) => (
                      <TableRow key={i}>
                        {Array.from({ length: 6 }).map((_, j) => (
                          <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>
                        ))}
                      </TableRow>
                    ))
                  ) : vendors.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                        <CheckCircle className="mx-auto mb-2 size-8 text-emerald-500" />
                        <p className="font-medium">All caught up!</p>
                        <p className="text-sm">No pending vendor applications</p>
                      </TableCell>
                    </TableRow>
                  ) : (
                    vendors
                      .filter((v) =>
                        !search ||
                        v.storeName.toLowerCase().includes(search.toLowerCase()) ||
                        v.phone?.includes(search)
                      )
                      .map((vendor) => {
                        const score = getCompletenessScore(vendor);
                        return (
                          <TableRow key={vendor.id} className="cursor-pointer hover:bg-muted/50" onClick={() => { setSelectedVendor(vendor); setDetailOpen(true); }}>
                            <TableCell>
                              <div className="flex items-center gap-3">
                                <Avatar className="size-9">
                                  {vendor.logo && <AvatarImage src={vendor.logo} alt={vendor.storeName} />}
                                  <AvatarFallback className="bg-amber-100 dark:bg-amber-950/30 text-amber-700 text-xs">
                                    {vendor.storeName?.charAt(0) || 'V'}
                                  </AvatarFallback>
                                </Avatar>
                                <div>
                                  <p className="font-medium text-sm">{vendor.storeName}</p>
                                  <p className="text-xs text-muted-foreground">@{vendor.storeSlug}</p>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell className="text-sm">
                              <div>{vendor.user?.email || '—'}</div>
                              <div className="text-xs text-muted-foreground">{vendor.phone || 'No phone'}</div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <div className="w-16 h-1.5 rounded-full bg-muted overflow-hidden">
                                  <div
                                    className={`h-full rounded-full ${
                                      score >= 80 ? 'bg-emerald-500' : score >= 50 ? 'bg-amber-500' : 'bg-red-500'
                                    }`}
                                    style={{ width: `${score}%` }}
                                  />
                                </div>
                                <span className={`text-xs font-medium ${getCompletenessColor(score)}`}>{score}%</span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1.5">
                                {vendor.nidNumber ? (
                                  <Badge variant="outline" className="text-xs gap-1">
                                    <CheckCircle className="size-3 text-emerald-500" /> NID
                                  </Badge>
                                ) : (
                                  <Badge variant="outline" className="text-xs gap-1 text-red-500 border-red-200">
                                    <XCircle className="size-3" /> NID
                                  </Badge>
                                )}
                                {vendor.tradeLicense ? (
                                  <Badge variant="outline" className="text-xs gap-1">
                                    <CheckCircle className="size-3 text-emerald-500" /> License
                                  </Badge>
                                ) : (
                                  <Badge variant="outline" className="text-xs gap-1 text-red-500 border-red-200">
                                    <XCircle className="size-3" /> License
                                  </Badge>
                                )}
                              </div>
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground">
                              {formatDate(vendor.createdAt)}
                            </TableCell>
                            <TableCell onClick={(e) => e.stopPropagation()}>
                              <div className="flex items-center gap-1">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="size-8"
                                  onClick={() => { setSelectedVendor(vendor); setDetailOpen(true); }}
                                >
                                  <Eye className="size-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="size-8 text-emerald-600 hover:text-emerald-700"
                                  disabled={processing === vendor.id}
                                  onClick={() => {
                                    setSelectedVendor(vendor);
                                    setConfirmAction('approved');
                                    setConfirmOpen(true);
                                  }}
                                >
                                  <CheckCircle className="size-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="size-8 text-red-600 hover:text-red-700"
                                  disabled={processing === vendor.id}
                                  onClick={() => {
                                    setSelectedVendor(vendor);
                                    setConfirmAction('rejected');
                                    setRejectionReason('');
                                    setConfirmOpen(true);
                                  }}
                                >
                                  <XCircle className="size-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="rejected">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Rejected Applications</CardTitle>
              <CardDescription>Previously rejected vendor applications</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Vendor</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Rejected Date</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    Array.from({ length: 3 }).map((_, i) => (
                      <TableRow key={i}>
                        {Array.from({ length: 4 }).map((_, j) => (
                          <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>
                        ))}
                      </TableRow>
                    ))
                  ) : vendors.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-12 text-muted-foreground">
                        No rejected applications
                      </TableCell>
                    </TableRow>
                  ) : (
                    vendors.map((vendor) => (
                      <TableRow key={vendor.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="size-9">
                              <AvatarFallback className="bg-red-100 dark:bg-red-950/30 text-red-700 text-xs">
                                {vendor.storeName?.charAt(0) || 'V'}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium text-sm">{vendor.storeName}</p>
                              <p className="text-xs text-muted-foreground">@{vendor.storeSlug}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm">
                          <div>{vendor.user?.email || '—'}</div>
                          <div className="text-xs text-muted-foreground">{vendor.phone || 'No phone'}</div>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {formatDate(vendor.updatedAt)}
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-emerald-600"
                            onClick={() => {
                              setSelectedVendor(vendor);
                              setConfirmAction('approved');
                              setConfirmOpen(true);
                            }}
                          >
                            <CheckCircle className="mr-1.5 size-3.5" />
                            Re-approve
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Vendor Detail Dialog */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Vendor Application Review</DialogTitle>
            <DialogDescription>Review vendor application details before approval</DialogDescription>
          </DialogHeader>
          {selectedVendor && (
            <div className="space-y-6">
              {/* Profile Header */}
              <div className="flex items-center gap-4">
                <Avatar className="size-16">
                  {selectedVendor.logo && <AvatarImage src={selectedVendor.logo} alt={selectedVendor.storeName} />}
                  <AvatarFallback className="bg-amber-100 dark:bg-amber-950/30 text-amber-700 text-2xl">
                    {selectedVendor.storeName?.charAt(0) || 'V'}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-lg">{selectedVendor.storeName}</h3>
                    <Badge variant="secondary" className={`text-xs capitalize ${getStatusColor(selectedVendor.status)}`}>
                      {selectedVendor.status}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Applied {formatDate(selectedVendor.createdAt)} • @{selectedVendor.storeSlug}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="text-xs font-medium">Completeness:</div>
                    <div className="w-24 h-1.5 rounded-full bg-muted overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          getCompletenessScore(selectedVendor) >= 80 ? 'bg-emerald-500' : getCompletenessScore(selectedVendor) >= 50 ? 'bg-amber-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${getCompletenessScore(selectedVendor)}%` }}
                      />
                    </div>
                    <span className={`text-xs font-medium ${getCompletenessColor(getCompletenessScore(selectedVendor))}`}>
                      {getCompletenessScore(selectedVendor)}%
                    </span>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Business Info */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Building2 className="size-4 text-emerald-600" />
                  <h4 className="font-medium text-sm">Business Information</h4>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-xs text-muted-foreground">Store Name</span>
                    <p className="font-medium">{selectedVendor.storeName}</p>
                  </div>
                  <div>
                    <span className="text-xs text-muted-foreground">Owner</span>
                    <p className="font-medium">{selectedVendor.user?.name || '—'}</p>
                  </div>
                  <div>
                    <span className="text-xs text-muted-foreground">Email</span>
                    <p className="font-medium">{selectedVendor.user?.email || '—'}</p>
                  </div>
                  <div>
                    <span className="text-xs text-muted-foreground">Phone</span>
                    <p className="font-medium">{selectedVendor.phone || '—'}</p>
                  </div>
                  <div className="col-span-2">
                    <span className="text-xs text-muted-foreground">Address</span>
                    <p className="font-medium">{selectedVendor.address || '—'}</p>
                  </div>
                  {selectedVendor.description && (
                    <div className="col-span-2">
                      <span className="text-xs text-muted-foreground">Description</span>
                      <p className="font-medium">{selectedVendor.description}</p>
                    </div>
                  )}
                </div>
              </div>

              <Separator />

              {/* Bank Details */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <CreditCard className="size-4 text-emerald-600" />
                  <h4 className="font-medium text-sm">Bank Details</h4>
                  {!selectedVendor.bankName && (
                    <Badge variant="outline" className="text-xs text-red-500 border-red-200">Missing</Badge>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-xs text-muted-foreground">Bank Name</span>
                    <p className="font-medium">{selectedVendor.bankName || '—'}</p>
                  </div>
                  <div>
                    <span className="text-xs text-muted-foreground">Account No.</span>
                    <p className="font-medium">{selectedVendor.bankAccount ? `••••${selectedVendor.bankAccount.slice(-4)}` : '—'}</p>
                  </div>
                  <div>
                    <span className="text-xs text-muted-foreground">Branch</span>
                    <p className="font-medium">{selectedVendor.bankBranch || '—'}</p>
                  </div>
                  <div>
                    <span className="text-xs text-muted-foreground">Routing No.</span>
                    <p className="font-medium">{selectedVendor.routingNumber || '—'}</p>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Documents */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <FileText className="size-4 text-emerald-600" />
                  <h4 className="font-medium text-sm">Documents</h4>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-lg border p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-medium">NID Number</span>
                      {selectedVendor.nidNumber ? (
                        <CheckCircle className="size-4 text-emerald-500" />
                      ) : (
                        <XCircle className="size-4 text-red-500" />
                      )}
                    </div>
                    <p className="text-sm font-medium">{selectedVendor.nidNumber || 'Not provided'}</p>
                  </div>
                  <div className="rounded-lg border p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-medium">Trade License</span>
                      {selectedVendor.tradeLicense ? (
                        <CheckCircle className="size-4 text-emerald-500" />
                      ) : (
                        <XCircle className="size-4 text-red-500" />
                      )}
                    </div>
                    <p className="text-sm font-medium">{selectedVendor.tradeLicense || 'Not provided'}</p>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Social & Commission */}
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium text-sm mb-2">Social Links</h4>
                  <div className="text-sm space-y-1">
                    <p>Facebook: {selectedVendor.facebook || '—'}</p>
                    <p>Instagram: {selectedVendor.instagram || '—'}</p>
                    <p>Website: {selectedVendor.website || '—'}</p>
                  </div>
                </div>
                <div>
                  <h4 className="font-medium text-sm mb-2">Commission</h4>
                  <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/30 p-3">
                    <p className="text-2xl font-bold text-emerald-600">{selectedVendor.commissionRate}%</p>
                    <p className="text-xs text-muted-foreground">Platform commission rate</p>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Rejection Reason */}
              <div className="space-y-2">
                <Label>Notes (optional)</Label>
                <Textarea
                  placeholder="Add approval notes or rejection reason..."
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  rows={2}
                />
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 pt-2">
                <Button
                  variant="outline"
                  className="text-red-600 hover:text-red-700 border-red-200"
                  disabled={processing === selectedVendor.id}
                  onClick={() => {
                    setConfirmAction('rejected');
                    setConfirmOpen(true);
                  }}
                >
                  <XCircle className="mr-2 size-4" />
                  Reject
                </Button>
                <Button
                  className="bg-emerald-600 hover:bg-emerald-700"
                  disabled={processing === selectedVendor.id}
                  onClick={() => {
                    setConfirmAction('approved');
                    setConfirmOpen(true);
                  }}
                >
                  <CheckCircle className="mr-2 size-4" />
                  Approve Vendor
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Confirm Action Dialog */}
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>
              {confirmAction === 'approved' ? 'Approve Vendor' : 'Reject Vendor'}
            </DialogTitle>
            <DialogDescription>
              {selectedVendor && confirmAction === 'approved'
                ? `Are you sure you want to approve "${selectedVendor.storeName}"?`
                : selectedVendor && `Are you sure you want to reject "${selectedVendor.storeName}"?`}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {confirmAction === 'rejected' && (
              <div className="space-y-2">
                <Label>Rejection Reason</Label>
                <Textarea
                  placeholder="Provide a reason for rejection..."
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  rows={2}
                />
              </div>
            )}
            {confirmAction === 'approved' && (
              <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/30 p-3 text-sm">
                <p className="font-medium text-emerald-800 dark:text-emerald-300">Approval Summary</p>
                <p className="text-xs text-emerald-700 dark:text-emerald-400 mt-1">
                  Vendor will receive a notification and can start selling immediately.
                </p>
              </div>
            )}
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setConfirmOpen(false)}>Cancel</Button>
              <Button
                className={confirmAction === 'approved' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-red-600 hover:bg-red-700'}
                disabled={processing === selectedVendor?.id}
                onClick={() => {
                  if (selectedVendor && confirmAction) {
                    handleAction(selectedVendor.id, confirmAction);
                  }
                }}
              >
                {confirmAction === 'approved' ? (
                  <>
                    <CheckCircle className="mr-1.5 size-4" />
                    Confirm Approval
                  </>
                ) : (
                  <>
                    <XCircle className="mr-1.5 size-4" />
                    Confirm Rejection
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default AdminVendorApprovals;
