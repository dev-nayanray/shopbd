'use client';

import {
  ArrowLeft, Star, Package, ShoppingCart, TrendingUp,
  BadgeCheck, MapPin, Phone, Mail, Globe, Facebook, Instagram,
  Edit, CheckCircle, XCircle, Banknote, AlertTriangle,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { formatPrice, formatPriceShort, formatDate, getStatusColor } from '@/lib/utils-ecommerce';
import type { VendorAnalytics, VendorWithdrawal, VendorWithUser } from './types';

interface VendorDetailViewProps {
  vendorId: string;
  onBack: () => void;
}

export function VendorDetailView({ vendorId, onBack }: VendorDetailViewProps) {
  const [vendor, setVendor] = useState<VendorWithUser | null>(null);
  const [analytics, setAnalytics] = useState<VendorAnalytics | null>(null);
  const [withdrawals, setWithdrawals] = useState<VendorWithdrawal[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'products' | 'orders' | 'payouts' | 'settings'>('overview');
  const [editCommissionOpen, setEditCommissionOpen] = useState(false);
  const [commissionRate, setCommissionRate] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  async function fetchVendorData() {
    setLoading(true);
    try {
      const [vendorRes, analyticsRes, withdrawalsRes] = await Promise.all([
        fetch(`/api/vendors/${vendorId}`),
        fetch(`/api/vendors/${vendorId}/analytics`),
        fetch(`/api/vendors/${vendorId}/withdrawals?limit=10`),
      ]);

      if (vendorRes.ok) {
        const json = await vendorRes.json();
        setVendor(json.data);
      }
      if (analyticsRes.ok) {
        const json = await analyticsRes.json();
        setAnalytics(json.data);
      }
      if (withdrawalsRes.ok) {
        const json = await withdrawalsRes.json();
        setWithdrawals(json.data || []);
      }
    } catch (error) {
      console.error('Failed to fetch vendor data:', error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchVendorData();
  }, [vendorId]);

  async function handleStatusAction(action: 'approved' | 'verified' | 'suspended' | 'rejected') {
    setActionLoading(true);
    try {
      const res = await fetch(`/api/vendors/${vendorId}/approve`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: action }),
      });
      if (res.ok) {
        toast.success(`Vendor ${action} successfully`);
        fetchVendorData();
      } else {
        toast.error('Failed to update vendor status');
      }
    } catch {
      toast.error('Failed to update vendor status');
    } finally {
      setActionLoading(false);
    }
  }

  async function handleUpdateCommission() {
    if (!commissionRate) return;
    setActionLoading(true);
    try {
      const res = await fetch(`/api/vendors/${vendorId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ commissionRate: parseFloat(commissionRate) }),
      });
      if (res.ok) {
        toast.success('Commission rate updated');
        setEditCommissionOpen(false);
        fetchVendorData();
      } else {
        toast.error('Failed to update commission');
      }
    } catch {
      toast.error('Failed to update commission');
    } finally {
      setActionLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-4 p-4 lg:p-6">
        <Skeleton className="h-8 w-32" />
        <div className="grid gap-4 md:grid-cols-3">
          <Skeleton className="h-40" />
          <Skeleton className="h-40" />
          <Skeleton className="h-40" />
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (!vendor) {
    return (
      <div className="p-6 text-center">
        <p className="text-muted-foreground">Vendor not found</p>
        <Button variant="outline" className="mt-4" onClick={onBack}>Go Back</Button>
      </div>
    );
  }

  const statusActions = {
    pending: [
      { action: 'approved' as const, label: 'Approve', icon: CheckCircle, className: 'bg-emerald-600 hover:bg-emerald-700' },
      { action: 'rejected' as const, label: 'Reject', icon: XCircle, className: 'bg-red-600 hover:bg-red-700' },
    ],
    approved: [
      { action: 'verified' as const, label: 'Verify', icon: BadgeCheck, className: 'bg-emerald-600 hover:bg-emerald-700' },
      { action: 'suspended' as const, label: 'Suspend', icon: AlertTriangle, className: 'bg-red-600 hover:bg-red-700' },
    ],
    verified: [
      { action: 'suspended' as const, label: 'Suspend', icon: AlertTriangle, className: 'bg-red-600 hover:bg-red-700' },
    ],
    rejected: [
      { action: 'approved' as const, label: 'Approve', icon: CheckCircle, className: 'bg-emerald-600 hover:bg-emerald-700' },
    ],
    suspended: [
      { action: 'approved' as const, label: 'Reactivate', icon: CheckCircle, className: 'bg-emerald-600 hover:bg-emerald-700' },
    ],
  };

  const currentActions = statusActions[vendor.status as keyof typeof statusActions] || [];

  const metricCards = [
    { title: 'Total Revenue', value: formatPriceShort(analytics?.overview.totalRevenue || 0), icon: TrendingUp, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-950/30' },
    { title: 'Total Orders', value: (analytics?.overview.totalOrders || 0).toString(), icon: ShoppingCart, color: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-950/30' },
    { title: 'Products', value: (analytics?.overview.totalProducts || 0).toString(), icon: Package, color: 'text-teal-600', bg: 'bg-teal-50 dark:bg-teal-950/30' },
    { title: 'Rating', value: vendor.rating.toFixed(1), icon: Star, color: 'text-yellow-600', bg: 'bg-yellow-50 dark:bg-yellow-950/30' },
    { title: 'Balance', value: formatPriceShort(vendor.balance), icon: Banknote, color: 'text-rose-600', bg: 'bg-rose-50 dark:bg-rose-950/30' },
    { title: 'Commission', value: `${vendor.commissionRate}%`, icon: Banknote, color: 'text-violet-600', bg: 'bg-violet-50 dark:bg-violet-950/30' },
  ];

  const detailTabs = [
    { id: 'overview' as const, label: 'Overview' },
    { id: 'products' as const, label: 'Products' },
    { id: 'orders' as const, label: 'Orders' },
    { id: 'payouts' as const, label: 'Payouts' },
    { id: 'settings' as const, label: 'Settings' },
  ];

  return (
    <div className="space-y-6 p-4 lg:p-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={onBack}>
            <ArrowLeft className="size-5" />
          </Button>
          <Avatar className="size-14">
            {vendor.logo && <AvatarImage src={vendor.logo} alt={vendor.storeName} />}
            <AvatarFallback className="bg-emerald-100 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 text-xl">
              {vendor.storeName?.charAt(0) || 'V'}
            </AvatarFallback>
          </Avatar>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold">{vendor.storeName}</h1>
              {vendor.verifiedAt && (
                <BadgeCheck className="size-5 text-emerald-500" />
              )}
            </div>
            <div className="flex items-center gap-2 mt-0.5">
              <Badge variant="secondary" className={`text-xs capitalize ${getStatusColor(vendor.status)}`}>
                {vendor.status}
              </Badge>
              <span className="text-sm text-muted-foreground">@{vendor.storeSlug}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {currentActions.map((sa) => {
            const Icon = sa.icon;
            return (
              <Button
                key={sa.action}
                className={sa.className}
                size="sm"
                disabled={actionLoading}
                onClick={() => handleStatusAction(sa.action)}
              >
                <Icon className="mr-1.5 size-4" />
                {sa.label}
              </Button>
            );
          })}
          <Button
            variant="outline"
            size="sm"
            onClick={() => { setCommissionRate(vendor.commissionRate.toString()); setEditCommissionOpen(true); }}
          >
            <Edit className="mr-1.5 size-4" />
            Edit Commission
          </Button>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
        {metricCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.title} className="relative overflow-hidden">
              <CardContent className="p-4">
                <div className={`flex size-9 items-center justify-center rounded-lg ${card.bg} mb-2`}>
                  <Icon className={`size-4 ${card.color}`} />
                </div>
                <p className="text-xs font-medium text-muted-foreground">{card.title}</p>
                <p className="text-lg font-bold">{card.value}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b overflow-x-auto">
        {detailTabs.map((tab) => (
          <button
            key={tab.id}
            className={`px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
              activeTab === tab.id
                ? 'border-b-2 border-emerald-600 text-emerald-600'
                : 'text-muted-foreground hover:text-foreground'
            }`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Profile Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Profile Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="flex items-center gap-2">
                  <Mail className="size-4 text-muted-foreground" />
                  <span>{vendor.user?.email || 'N/A'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="size-4 text-muted-foreground" />
                  <span>{vendor.phone || 'N/A'}</span>
                </div>
                <div className="flex items-center gap-2 col-span-2">
                  <MapPin className="size-4 text-muted-foreground shrink-0" />
                  <span>{vendor.address || 'N/A'}</span>
                </div>
                {vendor.website && (
                  <div className="flex items-center gap-2 col-span-2">
                    <Globe className="size-4 text-muted-foreground" />
                    <a href={vendor.website} target="_blank" rel="noopener" className="text-emerald-600 hover:underline">{vendor.website}</a>
                  </div>
                )}
                {vendor.facebook && (
                  <div className="flex items-center gap-2">
                    <Facebook className="size-4 text-muted-foreground" />
                    <span>{vendor.facebook}</span>
                  </div>
                )}
                {vendor.instagram && (
                  <div className="flex items-center gap-2">
                    <Instagram className="size-4 text-muted-foreground" />
                    <span>{vendor.instagram}</span>
                  </div>
                )}
              </div>
              {vendor.description && (
                <>
                  <Separator />
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-1">Description</p>
                    <p className="text-sm">{vendor.description}</p>
                  </div>
                </>
              )}
              <Separator />
              <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                <div>Joined: {formatDate(vendor.createdAt)}</div>
                <div>Verified: {vendor.verifiedAt ? formatDate(vendor.verifiedAt) : 'Not verified'}</div>
                <div>Total Reviews: {vendor.totalReviews}</div>
                <div>Total Sales: {vendor.totalSales}</div>
              </div>
            </CardContent>
          </Card>

          {/* Bank Details */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Bank & Documents</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-xs text-muted-foreground">Bank Name</span>
                  <p className="font-medium">{vendor.bankName || '—'}</p>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground">Account No.</span>
                  <p className="font-medium">{vendor.bankAccount ? `••••${vendor.bankAccount.slice(-4)}` : '—'}</p>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground">Branch</span>
                  <p className="font-medium">{vendor.bankBranch || '—'}</p>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground">Routing No.</span>
                  <p className="font-medium">{vendor.routingNumber || '—'}</p>
                </div>
              </div>
              <Separator />
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-xs text-muted-foreground">NID Number</span>
                  <p className="font-medium">{vendor.nidNumber || '—'}</p>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground">Trade License</span>
                  <p className="font-medium">{vendor.tradeLicense || '—'}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Top Products */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-base">Top Performing Products</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead className="text-right">Sold</TableHead>
                    <TableHead className="text-right">Revenue</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {analytics?.topProducts && analytics.topProducts.length > 0 ? (
                    analytics.topProducts.slice(0, 5).map((product) => (
                      <TableRow key={product.productId}>
                        <TableCell className="font-medium text-sm">{product.name}</TableCell>
                        <TableCell className="text-right text-sm">{product.sold}</TableCell>
                        <TableCell className="text-right text-sm font-medium text-emerald-600">{formatPriceShort(product.revenue)}</TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center py-6 text-muted-foreground text-sm">No sales data yet</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'products' && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Vendor Products ({vendor._count?.products || 0})</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Stock</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {vendor.products && vendor.products.length > 0 ? (
                  vendor.products.map((product) => (
                    <TableRow key={product.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="size-10 rounded-lg bg-muted flex items-center justify-center overflow-hidden">
                            {product.mainImage ? (
                              <img src={product.mainImage} alt={product.name} className="size-10 object-cover rounded-lg" />
                            ) : (
                              <Package className="size-4 text-muted-foreground" />
                            )}
                          </div>
                          <div>
                            <p className="font-medium text-sm line-clamp-1">{product.name}</p>
                            <p className="text-xs text-muted-foreground">{product.slug}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="font-medium text-sm">{formatPrice(product.price)}</TableCell>
                      <TableCell className="text-sm">
                        <Badge variant="secondary" className={product.stock > 0 ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400' : 'bg-red-100 text-red-800 dark:bg-red-950/30 dark:text-red-400'}>
                          {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={product.isActive ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400' : 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400'}>
                          {product.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">No products yet</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {activeTab === 'orders' && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Orders by Status</CardTitle>
          </CardHeader>
          <CardContent>
            {analytics?.ordersByStatus && Object.keys(analytics.ordersByStatus).length > 0 ? (
              <div className="grid gap-3 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {Object.entries(analytics.ordersByStatus).map(([status, count]) => (
                  <div key={status} className="rounded-lg border p-4">
                    <Badge variant="secondary" className={`text-xs capitalize mb-2 ${getStatusColor(status)}`}>
                      {status}
                    </Badge>
                    <p className="text-2xl font-bold">{count}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-8">No order data yet</p>
            )}
          </CardContent>
        </Card>
      )}

      {activeTab === 'payouts' && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Payout History</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Reference</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {withdrawals.length > 0 ? (
                  withdrawals.map((w) => (
                    <TableRow key={w.id}>
                      <TableCell className="text-sm">{formatDate(w.createdAt)}</TableCell>
                      <TableCell className="font-medium text-sm text-emerald-600">{formatPriceShort(w.amount)}</TableCell>
                      <TableCell className="text-sm capitalize">{w.method}</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={`text-xs capitalize ${getStatusColor(w.status)}`}>
                          {w.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">{w.transactionRef || '—'}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No payouts yet</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {activeTab === 'settings' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Commission Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Current Rate</p>
                  <p className="text-sm text-muted-foreground">{vendor.commissionRate}% commission on each sale</p>
                </div>
                <Button variant="outline" size="sm" onClick={() => { setCommissionRate(vendor.commissionRate.toString()); setEditCommissionOpen(true); }}>
                  <Edit className="mr-1.5 size-3.5" />
                  Change
                </Button>
              </div>
              <Separator />
              <div>
                <p className="text-sm font-medium mb-2">Commission Earnings Summary</p>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/30 p-3">
                    <p className="text-xs text-muted-foreground">Platform Earned</p>
                    <p className="font-bold text-emerald-600">{formatPriceShort(analytics?.overview.completedRevenue ? analytics.overview.completedRevenue * vendor.commissionRate / 100 : 0)}</p>
                  </div>
                  <div className="rounded-lg bg-blue-50 dark:bg-blue-950/30 p-3">
                    <p className="text-xs text-muted-foreground">Vendor Earned</p>
                    <p className="font-bold text-blue-600">{formatPriceShort(analytics?.overview.vendorEarnings || 0)}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Account Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Status</p>
                  <Badge variant="secondary" className={`text-xs capitalize mt-1 ${getStatusColor(vendor.status)}`}>{vendor.status}</Badge>
                </div>
                <div className="flex gap-2">
                  {currentActions.map((sa) => {
                    const Icon = sa.icon;
                    return (
                      <Button
                        key={sa.action}
                        variant="outline"
                        size="sm"
                        disabled={actionLoading}
                        onClick={() => handleStatusAction(sa.action)}
                      >
                        <Icon className="mr-1.5 size-3.5" />
                        {sa.label}
                      </Button>
                    );
                  })}
                </div>
              </div>
              <Separator />
              <div className="text-sm space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Verified</span>
                  <span>{vendor.verifiedAt ? formatDate(vendor.verifiedAt) : 'Not verified'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Created</span>
                  <span>{formatDate(vendor.createdAt)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Last Updated</span>
                  <span>{formatDate(vendor.updatedAt)}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Edit Commission Dialog */}
      <Dialog open={editCommissionOpen} onOpenChange={setEditCommissionOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Edit Commission Rate</DialogTitle>
            <DialogDescription>Set commission rate for {vendor.storeName}</DialogDescription>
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
              <p className="text-xs text-muted-foreground">Current: {vendor.commissionRate}%</p>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setEditCommissionOpen(false)}>Cancel</Button>
              <Button className="bg-emerald-600 hover:bg-emerald-700" disabled={actionLoading} onClick={handleUpdateCommission}>Save</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default VendorDetailView;
