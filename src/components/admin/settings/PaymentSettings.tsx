'use client';

import { CreditCard, Save, Eye, EyeOff } from 'lucide-react';
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';

interface Gateway {
  id: string; name: string; enabled: boolean; apiKey: string; secret: string; desc: string; local?: boolean;
}

const initialGateways: Gateway[] = [
  { id: 'stripe', name: 'Stripe', enabled: false, apiKey: '', secret: '', desc: 'International card payments' },
  { id: 'paypal', name: 'PayPal', enabled: false, apiKey: '', secret: '', desc: 'Global digital wallet' },
  { id: 'bkash', name: 'bKash', enabled: true, apiKey: 'bk_live_****', secret: '', desc: 'Mobile banking via bKash', local: true },
  { id: 'nagad', name: 'Nagad', enabled: true, apiKey: 'ng_live_****', secret: '', desc: 'Mobile banking via Nagad', local: true },
  { id: 'sslcommerz', name: 'SSLCommerz', enabled: true, apiKey: 'ssl_live_****', secret: '', desc: 'Popular BD payment gateway', local: true },
];

export function PaymentSettings() {
  const [gateways, setGateways] = useState<Gateway[]>(initialGateways);
  const [saving, setSaving] = useState(false);
  const [showKeys, setShowKeys] = useState<Record<string, boolean>>({});

  const toggleKey = (id: string) => setShowKeys((s) => ({ ...s, [id]: !s[id] }));
  const updateGateway = (id: string, field: keyof Gateway, value: string | boolean) =>
    setGateways((gs) => gs.map((g) => g.id === id ? { ...g, [field]: value } : g));

  const handleSave = async () => { setSaving(true); await new Promise((r) => setTimeout(r, 800)); setSaving(false); };

  return (
    <div className="space-y-6">
      {/* Local Gateways */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2"><CreditCard className="size-4 text-amber-600" /> Local Payment Gateways</CardTitle>
          <CardDescription>Bangladesh-specific payment methods</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {gateways.filter((g) => g.local).map((g) => (
            <div key={g.id} className="rounded-lg border p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">{g.name}</p>
                  <p className="text-xs text-muted-foreground">{g.desc}</p>
                </div>
                <Switch checked={g.enabled} onCheckedChange={(v) => updateGateway(g.id, 'enabled', v)} />
              </div>
              {g.enabled && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs">API Key</Label>
                    <div className="flex gap-1">
                      <Input
                        type={showKeys[g.id] ? 'text' : 'password'}
                        value={g.apiKey}
                        onChange={(e) => updateGateway(g.id, 'apiKey', e.target.value)}
                        className="text-xs"
                      />
                      <Button variant="ghost" size="icon" className="size-8 shrink-0" onClick={() => toggleKey(g.id)}>
                        {showKeys[g.id] ? <EyeOff className="size-3" /> : <Eye className="size-3" />}
                      </Button>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Secret Key</Label>
                    <Input type="password" placeholder="••••••••" className="text-xs" onChange={(e) => updateGateway(g.id, 'secret', e.target.value)} />
                  </div>
                </div>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      {/* International Gateways */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">International Gateways</CardTitle>
          <CardDescription>Global payment processors</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {gateways.filter((g) => !g.local).map((g) => (
            <div key={g.id} className="rounded-lg border p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">{g.name}</p>
                  <p className="text-xs text-muted-foreground">{g.desc}</p>
                </div>
                <Switch checked={g.enabled} onCheckedChange={(v) => updateGateway(g.id, 'enabled', v)} />
              </div>
              {g.enabled && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1"><Label className="text-xs">API Key</Label><Input type="password" placeholder="pk_live_..." className="text-xs" onChange={(e) => updateGateway(g.id, 'apiKey', e.target.value)} /></div>
                  <div className="space-y-1"><Label className="text-xs">Secret Key</Label><Input type="password" placeholder="sk_live_..." className="text-xs" onChange={(e) => updateGateway(g.id, 'secret', e.target.value)} /></div>
                </div>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={saving} className="bg-emerald-600 hover:bg-emerald-700 text-white">
          <Save className="size-4 mr-2" />{saving ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>
    </div>
  );
}

export default PaymentSettings;
