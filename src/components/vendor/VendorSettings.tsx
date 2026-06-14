'use client';

import {
  Store,
  Globe,
  Phone,
  MapPin,
  Building2,
  Save,
  Upload,
  Facebook,
  Instagram,
  ExternalLink,
  Loader2,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { formatPriceShort } from '@/lib/utils-ecommerce';
import { useAuthStore } from '@/stores/auth-store';
import type { VendorProfile } from '@/types';

interface VendorSettingsForm {
  storeName: string;
  description: string;
  logo: string | null;
  banner: string | null;
  phone: string;
  address: string;
  facebook: string;
  instagram: string;
  website: string;
  bankName: string;
  bankAccount: string;
  bankBranch: string;
  routingNumber: string;
}

export default function VendorSettings() {
  const [vendor, setVendor] = useState<VendorProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { user } = useAuthStore();
  const vendorId = user?.vendorProfile?.id;

  const [form, setForm] = useState<VendorSettingsForm>({
    storeName: '',
    description: '',
    logo: null,
    banner: null,
    phone: '',
    address: '',
    facebook: '',
    instagram: '',
    website: '',
    bankName: '',
    bankAccount: '',
    bankBranch: '',
    routingNumber: '',
  });

  useEffect(() => {
    async function fetchVendor() {
      if (!vendorId) return;
      try {
        const res = await fetch(`/api/vendors/${vendorId}`);
        if (res.ok) {
          const json = await res.json();
          setVendor(json.data);
          const v = json.data;
          setForm({
            storeName: v.storeName || '',
            description: v.description || '',
            logo: v.logo || null,
            banner: v.banner || null,
            phone: v.phone || '',
            address: v.address || '',
            facebook: v.facebook || '',
            instagram: v.instagram || '',
            website: v.website || '',
            bankName: v.bankName || '',
            bankAccount: v.bankAccount || '',
            bankBranch: v.bankBranch || '',
            routingNumber: v.routingNumber || '',
          });
        }
      } catch (error) {
        console.error('Failed to fetch vendor:', error);
        toast.error('Failed to load vendor settings');
      } finally {
        setLoading(false);
      }
    }
    fetchVendor();
  }, [vendorId]);

  const handleSave = async () => {
    if (!vendorId) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/vendors/${vendorId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      if (res.ok) {
        const json = await res.json();
        setVendor(json.data);
        toast.success('Settings saved successfully');
      } else {
        const data = await res.json();
        toast.error(data.error || 'Failed to save settings');
      }
    } catch {
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-4 lg:p-6 space-y-6">
        <div>
          <Skeleton className="h-8 w-48 mb-1" />
          <Skeleton className="h-4 w-72" />
        </div>
        <Skeleton className="h-[400px] w-full" />
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Store Settings</h1>
          <p className="text-muted-foreground">
            Manage your store profile, social links, and bank details.
          </p>
        </div>
        <Button
          className="bg-amber-600 hover:bg-amber-700 text-white"
          onClick={handleSave}
          disabled={saving}
        >
          {saving ? (
            <Loader2 className="mr-2 size-4 animate-spin" />
          ) : (
            <Save className="mr-2 size-4" />
          )}
          {saving ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>

      {/* Store Status */}
      <Card className="border-amber-200 dark:border-amber-800">
        <CardContent className="p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <Avatar className="size-16 rounded-xl">
            <AvatarImage src={form.logo || undefined} alt={form.storeName} />
            <AvatarFallback className="rounded-xl bg-amber-100 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 text-xl">
              {form.storeName?.charAt(0) || 'S'}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-semibold">{form.storeName || 'Your Store'}</h3>
              <Badge
                className={
                  vendor?.status === 'approved'
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400'
                    : vendor?.status === 'pending'
                    ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-950/30 dark:text-yellow-400'
                    : 'bg-red-100 text-red-700 dark:bg-red-950/30 dark:text-red-400'
                }
              >
                {vendor?.status || 'Unknown'}
              </Badge>
              {vendor?.verifiedAt && (
                <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400">
                  ✓ Verified
                </Badge>
              )}
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              Commission rate: {vendor?.commissionRate || 0}% | Balance: {formatPriceShort(vendor?.balance || 0)} | Rating: {vendor?.rating || 0}/5
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Settings Tabs */}
      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="w-full sm:w-auto">
          <TabsTrigger value="profile">Store Profile</TabsTrigger>
          <TabsTrigger value="social">Social Links</TabsTrigger>
          <TabsTrigger value="bank">Bank Details</TabsTrigger>
        </TabsList>

        {/* Store Profile Tab */}
        <TabsContent value="profile">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Store className="size-4 text-amber-600" />
                Store Profile
              </CardTitle>
              <CardDescription>
                Update your store&apos;s public-facing information.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="storeName">Store Name *</Label>
                  <Input
                    id="storeName"
                    value={form.storeName}
                    onChange={(e) => setForm({ ...form, storeName: e.target.value })}
                    placeholder="Your store name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <div className="relative">
                    <Phone className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
                    <Input
                      id="phone"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="+880 1XXXXXXXXX"
                      className="pl-9"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Store Description</Label>
                <Textarea
                  id="description"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Tell customers about your store, what you sell, and what makes you special..."
                  rows={4}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">Store Address</Label>
                <div className="relative">
                  <MapPin className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
                  <Input
                    id="address"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    placeholder="Store address"
                    className="pl-9"
                  />
                </div>
              </div>

              <Separator />

              {/* Logo & Banner */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <Label>Store Logo</Label>
                  <div className="flex items-center gap-4">
                    <Avatar className="size-20 rounded-xl border-2 border-dashed border-muted-foreground/25">
                      <AvatarImage src={form.logo || undefined} alt="Logo" />
                      <AvatarFallback className="rounded-xl bg-amber-50 dark:bg-amber-950/30 text-amber-600 text-2xl">
                        {form.storeName?.charAt(0) || 'S'}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 space-y-2">
                      <Input
                        value={form.logo || ''}
                        onChange={(e) => setForm({ ...form, logo: e.target.value || null })}
                        placeholder="Logo URL"
                      />
                      <p className="text-xs text-muted-foreground">
                        Recommended: 200x200px, PNG or JPG
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <Label>Store Banner</Label>
                  <div className="space-y-2">
                    {form.banner ? (
                      <div className="relative h-20 rounded-lg overflow-hidden">
                        <img
                          src={form.banner}
                          alt="Banner"
                          className="w-full h-full object-cover"
                        />
                        <Button
                          variant="destructive"
                          size="sm"
                          className="absolute top-1 right-1 size-6 p-0"
                          onClick={() => setForm({ ...form, banner: null })}
                        >
                          ×
                        </Button>
                      </div>
                    ) : (
                      <div className="h-20 rounded-lg border-2 border-dashed border-muted-foreground/25 flex items-center justify-center bg-muted/50">
                        <p className="text-xs text-muted-foreground">No banner uploaded</p>
                      </div>
                    )}
                    <Input
                      value={form.banner || ''}
                      onChange={(e) => setForm({ ...form, banner: e.target.value || null })}
                      placeholder="Banner URL"
                    />
                    <p className="text-xs text-muted-foreground">
                      Recommended: 1200x300px, PNG or JPG
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Social Links Tab */}
        <TabsContent value="social">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Globe className="size-4 text-amber-600" />
                Social Links
              </CardTitle>
              <CardDescription>
                Connect your social media accounts to increase your store&apos;s visibility.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="facebook" className="flex items-center gap-2">
                  <Facebook className="size-4 text-blue-600" />
                  Facebook
                </Label>
                <Input
                  id="facebook"
                  value={form.facebook}
                  onChange={(e) => setForm({ ...form, facebook: e.target.value })}
                  placeholder="https://facebook.com/your-store"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="instagram" className="flex items-center gap-2">
                  <Instagram className="size-4 text-pink-600" />
                  Instagram
                </Label>
                <Input
                  id="instagram"
                  value={form.instagram}
                  onChange={(e) => setForm({ ...form, instagram: e.target.value })}
                  placeholder="https://instagram.com/your-store"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="website" className="flex items-center gap-2">
                  <ExternalLink className="size-4 text-emerald-600" />
                  Website
                </Label>
                <Input
                  id="website"
                  value={form.website}
                  onChange={(e) => setForm({ ...form, website: e.target.value })}
                  placeholder="https://your-store.com"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Bank Details Tab */}
        <TabsContent value="bank">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Building2 className="size-4 text-amber-600" />
                Bank Account Details
              </CardTitle>
              <CardDescription>
                Your bank account details are used for processing withdrawals. This information is kept secure and private.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="bankName">Bank Name</Label>
                  <Input
                    id="bankName"
                    value={form.bankName}
                    onChange={(e) => setForm({ ...form, bankName: e.target.value })}
                    placeholder="e.g. Dutch-Bangla Bank"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bankBranch">Branch Name</Label>
                  <Input
                    id="bankBranch"
                    value={form.bankBranch}
                    onChange={(e) => setForm({ ...form, bankBranch: e.target.value })}
                    placeholder="e.g. Dhanmondi Branch"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="bankAccount">Account Number</Label>
                <Input
                  id="bankAccount"
                  value={form.bankAccount}
                  onChange={(e) => setForm({ ...form, bankAccount: e.target.value })}
                  placeholder="Enter your bank account number"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="routingNumber">Routing Number</Label>
                <Input
                  id="routingNumber"
                  value={form.routingNumber}
                  onChange={(e) => setForm({ ...form, routingNumber: e.target.value })}
                  placeholder="Enter routing number"
                />
              </div>

              <div className="p-4 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800">
                <p className="text-sm text-amber-800 dark:text-amber-300">
                  <strong>Security Notice:</strong> Your bank details are encrypted and only used for withdrawal processing. 
                  They will never be shared with third parties.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Save Button (bottom) */}
      <div className="flex justify-end gap-3">
        <Button variant="outline">Cancel</Button>
        <Button
          className="bg-amber-600 hover:bg-amber-700 text-white"
          onClick={handleSave}
          disabled={saving}
        >
          {saving ? (
            <Loader2 className="mr-2 size-4 animate-spin" />
          ) : (
            <Save className="mr-2 size-4" />
          )}
          {saving ? 'Saving...' : 'Save All Changes'}
        </Button>
      </div>
    </div>
  );
}
