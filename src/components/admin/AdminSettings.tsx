'use client';

import React, { useState } from 'react';
import {
  Store,
  CreditCard,
  Truck,
  Mail,
  Search,
  Globe,
  Save,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';

export function AdminSettings() {
  const [saving, setSaving] = useState(false);

  // General Settings
  const [storeName, setStoreName] = useState('ShopBD');
  const [storeDescription, setStoreDescription] = useState('Your one-stop eCommerce destination in Bangladesh');
  const [storeEmail, setStoreEmail] = useState('contact@shopbd.com');
  const [storePhone, setStorePhone] = useState('+880 1700-000000');
  const [currency, setCurrency] = useState('BDT');
  const [taxRate, setTaxRate] = useState('15');

  // Payment Settings
  const [codEnabled, setCodEnabled] = useState(true);
  const [bkashEnabled, setBkashEnabled] = useState(true);
  const [nagadEnabled, setNagadEnabled] = useState(true);
  const [rocketEnabled, setRocketEnabled] = useState(false);
  const [sslcommerzEnabled, setSslcommerzEnabled] = useState(true);
  const [stripeEnabled, setStripeEnabled] = useState(false);

  // Shipping Settings
  const [freeShippingThreshold, setFreeShippingThreshold] = useState('5000');
  const [standardShipping, setStandardShipping] = useState('120');
  const [expressShipping, setExpressShipping] = useState('250');
  const [shippingZones, setShippingZones] = useState('Bangladesh');

  // Email Settings
  const [orderConfirmation, setOrderConfirmation] = useState(true);
  const [orderShipped, setOrderShipped] = useState(true);
  const [orderDelivered, setOrderDelivered] = useState(true);
  const [welcomeEmail, setWelcomeEmail] = useState(true);
  const [newsletterEnabled, setNewsletterEnabled] = useState(true);
  const [smtpHost, setSmtpHost] = useState('smtp.gmail.com');
  const [smtpPort, setSmtpPort] = useState('587');
  const [smtpUser, setSmtpUser] = useState('');

  // SEO Settings
  const [metaTitle, setMetaTitle] = useState('ShopBD - Best Online Shopping in Bangladesh');
  const [metaDescription, setMetaDescription] = useState('Shop the latest electronics, fashion, home & living products at the best prices in Bangladesh. Free delivery on orders over ৳5,000.');
  const [metaKeywords, setMetaKeywords] = useState('online shopping, bangladesh, electronics, fashion, home decor');

  const handleSave = async () => {
    setSaving(true);
    // Simulate save
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setSaving(false);
  };

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground">
            Manage your store configuration and preferences.
          </p>
        </div>
        <Button
          onClick={handleSave}
          disabled={saving}
          className="bg-emerald-600 hover:bg-emerald-700 text-white"
        >
          <Save className="mr-2 size-4" />
          {saving ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>

      {/* Settings Tabs */}
      <Tabs defaultValue="general" className="space-y-6">
        <TabsList className="w-full sm:w-auto flex-wrap h-auto gap-1 bg-muted p-1">
          <TabsTrigger value="general" className="gap-2">
            <Store className="size-4" />
            General
          </TabsTrigger>
          <TabsTrigger value="payment" className="gap-2">
            <CreditCard className="size-4" />
            Payment
          </TabsTrigger>
          <TabsTrigger value="shipping" className="gap-2">
            <Truck className="size-4" />
            Shipping
          </TabsTrigger>
          <TabsTrigger value="email" className="gap-2">
            <Mail className="size-4" />
            Email
          </TabsTrigger>
          <TabsTrigger value="seo" className="gap-2">
            <Search className="size-4" />
            SEO
          </TabsTrigger>
        </TabsList>

        {/* General Settings */}
        <TabsContent value="general">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">General Settings</CardTitle>
              <CardDescription>Basic store information and configuration</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="storeName">Store Name</Label>
                  <Input
                    id="storeName"
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="storeEmail">Contact Email</Label>
                  <Input
                    id="storeEmail"
                    type="email"
                    value={storeEmail}
                    onChange={(e) => setStoreEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="storeDescription">Store Description</Label>
                <Textarea
                  id="storeDescription"
                  value={storeDescription}
                  onChange={(e) => setStoreDescription(e.target.value)}
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="storePhone">Phone Number</Label>
                  <Input
                    id="storePhone"
                    value={storePhone}
                    onChange={(e) => setStorePhone(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="currency">Currency</Label>
                  <Input
                    id="currency"
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="taxRate">Tax Rate (%)</Label>
                  <Input
                    id="taxRate"
                    type="number"
                    value={taxRate}
                    onChange={(e) => setTaxRate(e.target.value)}
                  />
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h3 className="text-sm font-medium">Store Logo</h3>
                <div className="flex items-center gap-4">
                  <div className="flex size-16 items-center justify-center rounded-xl bg-emerald-600 text-white">
                    <Store className="size-8" />
                  </div>
                  <div>
                    <Button variant="outline" size="sm">Upload Logo</Button>
                    <p className="text-xs text-muted-foreground mt-1">
                      PNG, JPG up to 2MB. Recommended 200×200px
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Payment Settings */}
        <TabsContent value="payment">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Payment Methods</CardTitle>
              <CardDescription>Configure accepted payment methods</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <h3 className="text-sm font-medium text-muted-foreground">Local Payment Methods</h3>
                {[
                  { name: 'Cash on Delivery (COD)', enabled: codEnabled, setEnabled: setCodEnabled, desc: 'Accept cash payment on delivery' },
                  { name: 'bKash', enabled: bkashEnabled, setEnabled: setBkashEnabled, desc: 'Mobile banking via bKash' },
                  { name: 'Nagad', enabled: nagadEnabled, setEnabled: setNagadEnabled, desc: 'Mobile banking via Nagad' },
                  { name: 'Rocket', enabled: rocketEnabled, setEnabled: setRocketEnabled, desc: 'Mobile banking via Rocket' },
                ].map((method) => (
                  <div key={method.name} className="flex items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <Label className="text-sm font-medium">{method.name}</Label>
                      <p className="text-xs text-muted-foreground">{method.desc}</p>
                    </div>
                    <Switch
                      checked={method.enabled}
                      onCheckedChange={method.setEnabled}
                    />
                  </div>
                ))}
              </div>

              <Separator />

              <div className="space-y-4">
                <h3 className="text-sm font-medium text-muted-foreground">Online Payment Gateways</h3>
                {[
                  { name: 'SSLCommerz', enabled: sslcommerzEnabled, setEnabled: setSslcommerzEnabled, desc: 'Popular BD payment gateway' },
                  { name: 'Stripe', enabled: stripeEnabled, setEnabled: setStripeEnabled, desc: 'International card payments' },
                ].map((method) => (
                  <div key={method.name} className="flex items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <Label className="text-sm font-medium">{method.name}</Label>
                      <p className="text-xs text-muted-foreground">{method.desc}</p>
                    </div>
                    <Switch
                      checked={method.enabled}
                      onCheckedChange={method.setEnabled}
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Shipping Settings */}
        <TabsContent value="shipping">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Shipping Configuration</CardTitle>
              <CardDescription>Set up shipping rates and zones</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="freeShipping">Free Shipping Threshold (৳)</Label>
                  <Input
                    id="freeShipping"
                    type="number"
                    value={freeShippingThreshold}
                    onChange={(e) => setFreeShippingThreshold(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">
                    Orders above this amount get free shipping
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="shippingZones">Shipping Zones</Label>
                  <Input
                    id="shippingZones"
                    value={shippingZones}
                    onChange={(e) => setShippingZones(e.target.value)}
                  />
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h3 className="text-sm font-medium text-muted-foreground">Shipping Methods</h3>
                <div className="rounded-lg border p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">Standard Delivery</p>
                      <p className="text-xs text-muted-foreground">3-5 business days</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">৳</span>
                      <Input
                        type="number"
                        value={standardShipping}
                        onChange={(e) => setStandardShipping(e.target.value)}
                        className="w-24"
                      />
                    </div>
                  </div>
                </div>
                <div className="rounded-lg border p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">Express Delivery</p>
                      <p className="text-xs text-muted-foreground">1-2 business days</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">৳</span>
                      <Input
                        type="number"
                        value={expressShipping}
                        onChange={(e) => setExpressShipping(e.target.value)}
                        className="w-24"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Email Settings */}
        <TabsContent value="email">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Email Settings</CardTitle>
              <CardDescription>Configure email notifications and SMTP</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <h3 className="text-sm font-medium text-muted-foreground">Notification Emails</h3>
                {[
                  { name: 'Order Confirmation', desc: 'Send confirmation email when order is placed', enabled: orderConfirmation, setEnabled: setOrderConfirmation },
                  { name: 'Order Shipped', desc: 'Notify customer when order is shipped', enabled: orderShipped, setEnabled: setOrderShipped },
                  { name: 'Order Delivered', desc: 'Notify customer when order is delivered', enabled: orderDelivered, setEnabled: setOrderDelivered },
                  { name: 'Welcome Email', desc: 'Send welcome email to new users', enabled: welcomeEmail, setEnabled: setWelcomeEmail },
                  { name: 'Newsletter', desc: 'Send promotional newsletters', enabled: newsletterEnabled, setEnabled: setNewsletterEnabled },
                ].map((item) => (
                  <div key={item.name} className="flex items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <Label className="text-sm font-medium">{item.name}</Label>
                      <p className="text-xs text-muted-foreground">{item.desc}</p>
                    </div>
                    <Switch
                      checked={item.enabled}
                      onCheckedChange={item.setEnabled}
                    />
                  </div>
                ))}
              </div>

              <Separator />

              <div className="space-y-4">
                <h3 className="text-sm font-medium text-muted-foreground">SMTP Configuration</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="smtpHost">SMTP Host</Label>
                    <Input
                      id="smtpHost"
                      value={smtpHost}
                      onChange={(e) => setSmtpHost(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="smtpPort">SMTP Port</Label>
                    <Input
                      id="smtpPort"
                      value={smtpPort}
                      onChange={(e) => setSmtpPort(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="smtpUser">SMTP Username</Label>
                    <Input
                      id="smtpUser"
                      value={smtpUser}
                      onChange={(e) => setSmtpUser(e.target.value)}
                      placeholder="your-email@gmail.com"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="smtpPass">SMTP Password</Label>
                    <Input
                      id="smtpPass"
                      type="password"
                      placeholder="••••••••"
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* SEO Settings */}
        <TabsContent value="seo">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">SEO Settings</CardTitle>
              <CardDescription>Optimize your store for search engines</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="metaTitle">Meta Title</Label>
                <Input
                  id="metaTitle"
                  value={metaTitle}
                  onChange={(e) => setMetaTitle(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  Recommended: 50-60 characters. Current: {metaTitle.length}
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="metaDescription">Meta Description</Label>
                <Textarea
                  id="metaDescription"
                  value={metaDescription}
                  onChange={(e) => setMetaDescription(e.target.value)}
                  rows={3}
                />
                <p className="text-xs text-muted-foreground">
                  Recommended: 150-160 characters. Current: {metaDescription.length}
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="metaKeywords">Meta Keywords</Label>
                <Input
                  id="metaKeywords"
                  value={metaKeywords}
                  onChange={(e) => setMetaKeywords(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  Comma-separated keywords
                </p>
              </div>

              <Separator />

              <div className="space-y-4">
                <h3 className="text-sm font-medium">Search Engine Preview</h3>
                <div className="rounded-lg border bg-muted/30 p-4 space-y-1">
                  <p className="text-lg text-blue-600 dark:text-blue-400 font-medium line-clamp-1">
                    {metaTitle}
                  </p>
                  <p className="text-xs text-green-700 dark:text-green-400">
                    shopbd.com
                  </p>
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {metaDescription}
                  </p>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h3 className="text-sm font-medium">Advanced SEO</h3>
                <div className="flex items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <Label className="text-sm font-medium">Enable Sitemap</Label>
                    <p className="text-xs text-muted-foreground">Auto-generate XML sitemap</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <Label className="text-sm font-medium">Robots.txt</Label>
                    <p className="text-xs text-muted-foreground">Allow search engine crawling</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <Label className="text-sm font-medium">Canonical URLs</Label>
                    <p className="text-xs text-muted-foreground">Add canonical tags to prevent duplicate content</p>
                  </div>
                  <Switch defaultChecked />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
