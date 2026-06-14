'use client';

import { Percent, TrendingUp, Edit, Info } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { formatPriceShort, getStatusColor } from '@/lib/utils-ecommerce';
import { COMMISSION_TIERS } from './types';
import type { VendorWithUser } from './types';

export function CommissionSystem() {
  const [vendors, setVendors] = useState<VendorWithUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [editOpen, setEditOpen] = useState(false);
  const [selectedVendor, setSelectedVendor] = useState<VendorWithUser | null>(null);
  const [newRate, setNewRate] = useState('');
  const [calcAmount, setCalcAmount] = useState('10000');
  const [calcRate, setCalcRate] = useState('10');

  useEffect(() => {
    fetchVendors();
  }, []);

  async function fetchVendors() {
    setLoading(true);
    try {
      const res = await fetch('/api/vendors?limit=100');
      if (res.ok) {
        const json = await res.json();
        setVendors(json.data || []);
      }
    } catch (error) {
      console.error('Failed to fetch vendors:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdateCommission() {
    if (!selectedVendor || !newRate) return;
    try {
      const res = await fetch(`/api/vendors/${selectedVendor.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ commissionRate: parseFloat(newRate) }),
      });
      if (res.ok) {
        toast.success('Commission rate updated');
        setEditOpen(false);
        fetchVendors();
      } else {
        toast.error('Failed to update commission');
      }
    } catch {
      toast.error('Failed to update commission');
    }
  }

  const activeVendors = vendors.filter((v) => ['approved', 'verified'].includes(v.status));

  // Calculate commission stats
  const totalCommissionEarned = activeVendors.reduce((sum, v) => sum + v.totalSales * v.commissionRate / 100, 0);
  const avgCommissionRate = activeVendors.length > 0
    ? activeVendors.reduce((sum, v) => sum + v.commissionRate, 0) / activeVendors.length
    : 0;

  // Calculate calculator results
  const calcAmountNum = parseFloat(calcAmount) || 0;
  const calcRateNum = parseFloat(calcRate) || 0;
  const calcCommission = calcAmountNum * calcRateNum / 100;
  const calcVendorEarning = calcAmountNum - calcCommission;

  // Get tier for an amount
  function getTierForAmount(amount: number) {
    for (const tier of COMMISSION_TIERS) {
      if (amount >= tier.minSales && amount <= tier.maxSales) return tier;
    }
    return COMMISSION_TIERS[COMMISSION_TIERS.length - 1];
  }

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="relative overflow-hidden">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Vendors</p>
                <p className="text-2xl font-bold">{activeVendors.length}</p>
              </div>
              <div className="flex size-12 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/30">
                <Percent className="size-6 text-emerald-600" />
              </div>
            </div>
          </CardContent>
          <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-emerald-500 to-emerald-600" />
        </Card>

        <Card className="relative overflow-hidden">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Avg. Commission</p>
                <p className="text-2xl font-bold">{avgCommissionRate.toFixed(1)}%</p>
              </div>
              <div className="flex size-12 items-center justify-center rounded-xl bg-amber-50 dark:bg-amber-950/30">
                <TrendingUp className="size-6 text-amber-600" />
              </div>
            </div>
          </CardContent>
          <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-amber-500 to-amber-600" />
        </Card>

        <Card className="relative overflow-hidden">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Commission</p>
                <p className="text-2xl font-bold">{formatPriceShort(totalCommissionEarned)}</p>
              </div>
              <div className="flex size-12 items-center justify-center rounded-xl bg-teal-50 dark:bg-teal-950/30">
                <TrendingUp className="size-6 text-teal-600" />
              </div>
            </div>
          </CardContent>
          <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-teal-500 to-teal-600" />
        </Card>

        <Card className="relative overflow-hidden">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Tier Rules</p>
                <p className="text-2xl font-bold">{COMMISSION_TIERS.length}</p>
              </div>
              <div className="flex size-12 items-center justify-center rounded-xl bg-violet-50 dark:bg-violet-950/30">
                <Info className="size-6 text-violet-600" />
              </div>
            </div>
          </CardContent>
          <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-violet-500 to-violet-600" />
        </Card>
      </div>

      <Tabs defaultValue="rates">
        <TabsList>
          <TabsTrigger value="rates">Commission Rates</TabsTrigger>
          <TabsTrigger value="tiers">Tiered Rules</TabsTrigger>
          <TabsTrigger value="calculator">Calculator</TabsTrigger>
        </TabsList>

        <TabsContent value="rates" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Vendor Commission Rates</CardTitle>
              <CardDescription>Manage commission rates for each vendor</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Vendor</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Total Sales</TableHead>
                    <TableHead>Commission Rate</TableHead>
                    <TableHead>Platform Earned</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <TableRow key={i}>
                        {Array.from({ length: 6 }).map((_, j) => (
                          <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>
                        ))}
                      </TableRow>
                    ))
                  ) : vendors.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No vendors found</TableCell>
                    </TableRow>
                  ) : (
                    vendors.map((vendor) => (
                      <TableRow key={vendor.id}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div className="size-8 rounded-full bg-emerald-100 dark:bg-emerald-950/30 flex items-center justify-center text-emerald-700 dark:text-emerald-400 text-xs font-medium">
                              {vendor.storeName?.charAt(0) || 'V'}
                            </div>
                            <div>
                              <p className="font-medium text-sm">{vendor.storeName}</p>
                              <p className="text-xs text-muted-foreground">{vendor.user?.email || ''}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className={`text-xs capitalize ${getStatusColor(vendor.status)}`}>{vendor.status}</Badge>
                        </TableCell>
                        <TableCell className="text-sm font-medium">{formatPriceShort(vendor.totalSales)}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="font-mono">{vendor.commissionRate}%</Badge>
                        </TableCell>
                        <TableCell className="text-sm font-medium text-emerald-600">
                          {formatPriceShort(vendor.totalSales * vendor.commissionRate / 100)}
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedVendor(vendor);
                              setNewRate(vendor.commissionRate.toString());
                              setEditOpen(true);
                            }}
                          >
                            <Edit className="size-4" />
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

        <TabsContent value="tiers" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Tiered Commission Rules</CardTitle>
              <CardDescription>Commission rates based on vendor sales volume</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {COMMISSION_TIERS.map((tier, idx) => (
                  <div key={idx} className="flex items-center gap-4 p-4 rounded-lg border">
                    <div className="flex size-12 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950/30">
                      <Percent className="size-5 text-emerald-600" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-medium">{tier.label}</p>
                        <Badge variant="outline" className="font-mono">{tier.rate}%</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Sales: ৳{tier.minSales.toLocaleString()} — {tier.maxSales === Infinity ? '∞' : `৳${tier.maxSales.toLocaleString()}`}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">Active Vendors</p>
                      <p className="text-lg font-bold text-emerald-600">
                        {activeVendors.filter((v) => v.totalSales >= tier.minSales && v.totalSales <= tier.maxSales).length}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="calculator" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Commission Calculator</CardTitle>
              <CardDescription>Calculate commission split for a sale amount</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Sale Amount (BDT)</Label>
                  <Input
                    type="number"
                    value={calcAmount}
                    onChange={(e) => setCalcAmount(e.target.value)}
                    placeholder="10000"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Commission Rate (%)</Label>
                  <Input
                    type="number"
                    min="0"
                    max="100"
                    step="0.5"
                    value={calcRate}
                    onChange={(e) => setCalcRate(e.target.value)}
                    placeholder="10"
                  />
                </div>
              </div>
              <Separator />
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/30 p-4 text-center">
                  <p className="text-xs text-muted-foreground">Platform Commission</p>
                  <p className="text-2xl font-bold text-emerald-600">{formatPriceShort(calcCommission)}</p>
                  <p className="text-xs text-emerald-600">{calcRateNum}%</p>
                </div>
                <div className="rounded-lg bg-blue-50 dark:bg-blue-950/30 p-4 text-center">
                  <p className="text-xs text-muted-foreground">Vendor Earning</p>
                  <p className="text-2xl font-bold text-blue-600">{formatPriceShort(calcVendorEarning)}</p>
                  <p className="text-xs text-blue-600">{(100 - calcRateNum).toFixed(1)}%</p>
                </div>
                <div className="rounded-lg bg-amber-50 dark:bg-amber-950/30 p-4 text-center">
                  <p className="text-xs text-muted-foreground">Suggested Tier</p>
                  <p className="text-2xl font-bold text-amber-600">{getTierForAmount(calcAmountNum).label}</p>
                  <p className="text-xs text-amber-600">{getTierForAmount(calcAmountNum).rate}% rate</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Edit Commission Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Edit Commission Rate</DialogTitle>
            <DialogDescription>Set commission rate for {selectedVendor?.storeName}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Commission Rate (%)</Label>
              <Input
                type="number"
                min="0"
                max="100"
                step="0.5"
                value={newRate}
                onChange={(e) => setNewRate(e.target.value)}
                placeholder="e.g., 10"
              />
              <p className="text-xs text-muted-foreground">Current: {selectedVendor?.commissionRate}%</p>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setEditOpen(false)}>Cancel</Button>
              <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleUpdateCommission}>Save</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default CommissionSystem;
