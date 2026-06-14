'use client';

import {
  Link2, CheckCircle2, XCircle, Settings, DollarSign, MousePointer, TrendingUp,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatPriceShort, getStatusColor } from '@/lib/utils-ecommerce';

interface Affiliate {
  id: string;
  name: string;
  email: string;
  code: string;
  totalClicks: number;
  totalConversions: number;
  totalEarnings: number;
  commissionRate: number;
  status: 'active' | 'pending' | 'rejected' | 'suspended';
  createdAt: string;
}

export function AffiliatesManager() {
  const [affiliates, setAffiliates] = useState<Affiliate[]>([]);
  const [loading, setLoading] = useState(true);
  const [commissionDialogOpen, setCommissionDialogOpen] = useState(false);
  const [selectedAffiliate, setSelectedAffiliate] = useState<Affiliate | null>(null);
  const [newRate, setNewRate] = useState('');

  useEffect(() => {
    fetchAffiliates();
  }, []);

  async function fetchAffiliates() {
    setLoading(true);
    try {
      const res = await fetch('/api/marketing/affiliates');
      if (res.ok) {
        const json = await res.json();
        setAffiliates(json.data || []);
      }
    } catch {
      setAffiliates([
        { id: '1', name: 'Rafiq Ahmed', email: 'rafiq@example.com', code: 'AFF-R4H8M2', totalClicks: 1247, totalConversions: 89, totalEarnings: 44500, commissionRate: 5, status: 'active', createdAt: '2025-03-15' },
        { id: '2', name: 'Nadia Islam', email: 'nadia@example.com', code: 'AFF-P9Q3W7', totalClicks: 560, totalConversions: 34, totalEarnings: 17000, commissionRate: 5, status: 'active', createdAt: '2025-04-01' },
        { id: '3', name: 'Imran Khan', email: 'imran@example.com', code: 'AFF-L2T6Y0', totalClicks: 0, totalConversions: 0, totalEarnings: 0, commissionRate: 5, status: 'pending', createdAt: '2025-06-10' },
        { id: '4', name: 'Sadia Akter', email: 'sadia@example.com', code: 'AFF-Z8X1C5', totalClicks: 890, totalConversions: 56, totalEarnings: 33600, commissionRate: 6, status: 'active', createdAt: '2025-02-20' },
        { id: '5', name: 'Kamal Hossain', email: 'kamal@example.com', code: 'AFF-B3N7M1', totalClicks: 120, totalConversions: 2, totalEarnings: 800, commissionRate: 5, status: 'rejected', createdAt: '2025-06-08' },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleApprove(id: string) {
    setAffiliates(affiliates.map((a) => a.id === id ? { ...a, status: 'active' as const } : a));
    toast.success('Affiliate approved');
  }

  function handleReject(id: string) {
    setAffiliates(affiliates.map((a) => a.id === id ? { ...a, status: 'rejected' as const } : a));
    toast.success('Affiliate rejected');
  }

  function handleSuspend(id: string) {
    setAffiliates(affiliates.map((a) => a.id === id ? { ...a, status: 'suspended' as const } : a));
    toast.success('Affiliate suspended');
  }

  function openCommissionDialog(affiliate: Affiliate) {
    setSelectedAffiliate(affiliate);
    setNewRate(String(affiliate.commissionRate));
    setCommissionDialogOpen(true);
  }

  function saveCommission() {
    if (selectedAffiliate) {
      setAffiliates(affiliates.map((a) =>
        a.id === selectedAffiliate.id ? { ...a, commissionRate: parseFloat(newRate) || a.commissionRate } : a
      ));
      toast.success('Commission rate updated');
    }
    setCommissionDialogOpen(false);
  }

  const pendingCount = affiliates.filter((a) => a.status === 'pending').length;
  const totalEarnings = affiliates.reduce((s, a) => s + a.totalEarnings, 0);
  const totalClicks = affiliates.reduce((s, a) => s + a.totalClicks, 0);
  const totalConversions = affiliates.reduce((s, a) => s + a.totalConversions, 0);

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold">Affiliate Program</h3>
        <p className="text-sm text-muted-foreground">Manage affiliates and track conversions</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Link2 className="size-4 text-emerald-600" />
              <div>
                <p className="text-xs text-muted-foreground">Active Affiliates</p>
                <p className="text-lg font-bold">{affiliates.filter((a) => a.status === 'active').length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <MousePointer className="size-4 text-amber-600" />
              <div>
                <p className="text-xs text-muted-foreground">Total Clicks</p>
                <p className="text-lg font-bold">{totalClicks.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="size-4 text-violet-600" />
              <div>
                <p className="text-xs text-muted-foreground">Conversions</p>
                <p className="text-lg font-bold">{totalConversions}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <DollarSign className="size-4 text-emerald-600" />
              <div>
                <p className="text-xs text-muted-foreground">Total Paid</p>
                <p className="text-lg font-bold">{formatPriceShort(totalEarnings)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Pending Applications */}
      {pendingCount > 0 && (
        <Card className="border-amber-200 dark:border-amber-900/50">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm text-amber-700 dark:text-amber-400">
              {pendingCount} Pending Application{pendingCount > 1 ? 's' : ''}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {affiliates.filter((a) => a.status === 'pending').map((aff) => (
                <div key={aff.id} className="flex items-center justify-between p-3 rounded-lg bg-amber-50/50 dark:bg-amber-950/10">
                  <div>
                    <p className="font-medium text-sm">{aff.name}</p>
                    <p className="text-xs text-muted-foreground">{aff.email}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" className="text-emerald-600 border-emerald-200 hover:bg-emerald-50 dark:border-emerald-800 dark:hover:bg-emerald-950/30" onClick={() => handleApprove(aff.id)}>
                      <CheckCircle2 className="mr-1 size-3.5" />
                      Approve
                    </Button>
                    <Button size="sm" variant="outline" className="text-red-600 border-red-200 hover:bg-red-50 dark:border-red-800 dark:hover:bg-red-950/30" onClick={() => handleReject(aff.id)}>
                      <XCircle className="mr-1 size-3.5" />
                      Reject
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Affiliates Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Code</TableHead>
                  <TableHead className="hidden md:table-cell">Clicks</TableHead>
                  <TableHead className="hidden md:table-cell">Conversions</TableHead>
                  <TableHead>Earnings</TableHead>
                  <TableHead>Commission</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-[100px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <TableRow key={i}>
                      {Array.from({ length: 8 }).map((_, j) => (
                        <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : affiliates.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">No affiliates yet</TableCell>
                  </TableRow>
                ) : (
                  affiliates.map((aff) => (
                    <TableRow key={aff.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium text-sm">{aff.name}</p>
                          <p className="text-xs text-muted-foreground">{aff.email}</p>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-sm font-bold">{aff.code}</TableCell>
                      <TableCell className="hidden md:table-cell text-sm">{aff.totalClicks.toLocaleString()}</TableCell>
                      <TableCell className="hidden md:table-cell text-sm">{aff.totalConversions}</TableCell>
                      <TableCell className="text-sm font-medium text-emerald-600">{formatPriceShort(aff.totalEarnings)}</TableCell>
                      <TableCell className="text-sm">{aff.commissionRate}%</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={`text-xs capitalize ${getStatusColor(aff.status === 'active' ? 'active' : aff.status === 'pending' ? 'pending' : aff.status === 'rejected' ? 'rejected' : 'inactive')}`}>
                          {aff.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Button variant="ghost" size="icon" className="size-7" onClick={() => openCommissionDialog(aff)} title="Set commission">
                            <Settings className="size-3.5" />
                          </Button>
                          {aff.status === 'active' && (
                            <Button variant="ghost" size="icon" className="size-7 text-red-600" onClick={() => handleSuspend(aff.id)} title="Suspend">
                              <XCircle className="size-3.5" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Commission Dialog */}
      <Dialog open={commissionDialogOpen} onOpenChange={setCommissionDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Set Commission Rate</DialogTitle>
            <DialogDescription>Adjust the commission rate for {selectedAffiliate?.name}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Commission Rate (%)</Label>
              <Input type="number" value={newRate} onChange={(e) => setNewRate(e.target.value)} min={0} max={50} step={0.5} />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setCommissionDialogOpen(false)}>Cancel</Button>
              <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={saveCommission}>Save</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default AffiliatesManager;
