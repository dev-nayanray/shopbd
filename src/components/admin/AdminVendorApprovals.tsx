'use client';

import React, { useEffect, useState } from 'react';
import {
  CheckCircle,
  XCircle,
  Clock,
  Store,
  Eye,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { formatPriceShort, formatDate, getStatusColor } from '@/lib/utils-ecommerce';
import { toast } from 'sonner';
import type { VendorProfile } from '@/types';

export function AdminVendorApprovals() {
  const [vendors, setVendors] = useState<VendorProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedVendor, setSelectedVendor] = useState<VendorProfile | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [processing, setProcessing] = useState<string | null>(null);

  useEffect(() => {
    fetchPendingVendors();
  }, []);

  async function fetchPendingVendors() {
    setLoading(true);
    try {
      const res = await fetch('/api/vendors?status=pending&limit=50');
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

  async function handleAction(vendorId: string, action: 'approved' | 'rejected') {
    setProcessing(vendorId);
    try {
      const body: Record<string, string> = { status: action };
      if (action === 'rejected' && rejectionReason) {
        body.reason = rejectionReason;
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
        setRejectionReason('');
      } else {
        toast.error('Failed to update vendor status');
      }
    } catch {
      toast.error('Failed to update vendor status');
    } finally {
      setProcessing(null);
    }
  }

  const pendingCount = vendors.length;

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Vendor Approvals</h1>
          <p className="text-muted-foreground">Review and manage vendor applications</p>
        </div>
        <Badge variant="secondary" className="text-sm bg-amber-100 text-amber-800 dark:bg-amber-950/30 dark:text-amber-400">
          <Clock className="mr-1 size-3.5" />
          {pendingCount} Pending
        </Badge>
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
                <p className="text-2xl font-bold text-red-600">
                  {vendors.filter((v) => !v.phone && !v.address).length}
                </p>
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
                <p className="text-2xl font-bold text-emerald-600">
                  {vendors.filter((v) => v.phone && v.address).length}
                </p>
              </div>
              <div className="flex size-12 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/30">
                <CheckCircle className="size-6 text-emerald-600" />
              </div>
            </div>
          </CardContent>
          <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-emerald-500 to-emerald-600" />
        </Card>
      </div>

      {/* Pending Vendors List */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pending Applications</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Vendor</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Applied</TableHead>
                <TableHead>Profile</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <TableRow key={i}>
                    {Array.from({ length: 5 }).map((_, j) => (
                      <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>
                    ))}
                  </TableRow>
                ))
              ) : vendors.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-12 text-muted-foreground">
                    <CheckCircle className="mx-auto mb-2 size-8 text-emerald-500" />
                    <p className="font-medium">All caught up!</p>
                    <p className="text-sm">No pending vendor applications</p>
                  </TableCell>
                </TableRow>
              ) : (
                vendors.map((vendor) => (
                  <TableRow key={vendor.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="size-9">
                          <AvatarFallback className="bg-amber-100 dark:bg-amber-950/30 text-amber-700 text-xs">
                            {vendor.storeName?.charAt(0) || 'V'}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium text-sm">{vendor.storeName}</p>
                          <p className="text-xs text-muted-foreground">{vendor.storeSlug}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm">
                      <div>{vendor.phone || '—'}</div>
                      <div className="text-xs text-muted-foreground">{vendor.address || 'No address'}</div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatDate(vendor.createdAt)}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        {vendor.phone ? (
                          <CheckCircle className="size-3.5 text-emerald-500" />
                        ) : (
                          <AlertTriangle className="size-3.5 text-amber-500" />
                        )}
                        <span className="text-xs">
                          {vendor.phone && vendor.address ? 'Complete' : 'Incomplete'}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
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
                          onClick={() => handleAction(vendor.id, 'approved')}
                        >
                          <CheckCircle className="size-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="size-8 text-red-600 hover:text-red-700"
                          disabled={processing === vendor.id}
                          onClick={() => handleAction(vendor.id, 'rejected')}
                        >
                          <XCircle className="size-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Vendor Detail Dialog */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Vendor Application</DialogTitle>
            <DialogDescription>Review vendor application details</DialogDescription>
          </DialogHeader>
          {selectedVendor && (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Avatar className="size-14">
                  <AvatarFallback className="bg-amber-100 dark:bg-amber-950/30 text-amber-700 text-xl">
                    {selectedVendor.storeName?.charAt(0) || 'V'}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-semibold text-lg">{selectedVendor.storeName}</h3>
                  <p className="text-sm text-muted-foreground">Applied {formatDate(selectedVendor.createdAt)}</p>
                </div>
              </div>
              <Separator />
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><span className="text-muted-foreground">Slug:</span> {selectedVendor.storeSlug}</div>
                <div><span className="text-muted-foreground">Phone:</span> {selectedVendor.phone || 'N/A'}</div>
                <div className="col-span-2"><span className="text-muted-foreground">Address:</span> {selectedVendor.address || 'N/A'}</div>
                <div><span className="text-muted-foreground">Facebook:</span> {selectedVendor.facebook || 'N/A'}</div>
                <div><span className="text-muted-foreground">Instagram:</span> {selectedVendor.instagram || 'N/A'}</div>
                <div><span className="text-muted-foreground">Website:</span> {selectedVendor.website || 'N/A'}</div>
                <div><span className="text-muted-foreground">Commission:</span> {selectedVendor.commissionRate}%</div>
              </div>
              {selectedVendor.description && (
                <>
                  <Separator />
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Description</p>
                    <p className="text-sm">{selectedVendor.description}</p>
                  </div>
                </>
              )}
              <Separator />
              <div className="space-y-2">
                <p className="text-sm font-medium">Rejection Reason (optional)</p>
                <Textarea
                  placeholder="Enter reason for rejection..."
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  rows={2}
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  className="text-red-600 hover:text-red-700"
                  disabled={processing === selectedVendor.id}
                  onClick={() => handleAction(selectedVendor.id, 'rejected')}
                >
                  <XCircle className="mr-2 size-4" />
                  Reject
                </Button>
                <Button
                  className="bg-emerald-600 hover:bg-emerald-700"
                  disabled={processing === selectedVendor.id}
                  onClick={() => handleAction(selectedVendor.id, 'approved')}
                >
                  <CheckCircle className="mr-2 size-4" />
                  Approve
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
