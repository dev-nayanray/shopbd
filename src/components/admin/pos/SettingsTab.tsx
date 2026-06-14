'use client';

import { Receipt, DollarSign, CreditCard, Smartphone, ScanBarcode, Monitor, Save } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';

export function SettingsTab() {
  const [settings, setSettings] = useState({
    receiptHeader: 'ShopBD Commerce', receiptFooter: 'Thank you for shopping with us!',
    taxRate: '15', taxEnabled: true, taxLabel: 'VAT',
    cashEnabled: true, cardEnabled: true, mobileEnabled: true,
    barcodeEnabled: true, barcodePrefix: 'SKU',
    displayMode: 'compact', showItemImages: true, receiptAutoPrint: false,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('pos-settings');
    if (saved) { try { setSettings(JSON.parse(saved)); } catch { /* ignore */ } }
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      localStorage.setItem('pos-settings', JSON.stringify(settings));
      await fetch('/api/settings', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key: 'pos', value: settings }) }).catch(() => {});
      toast.success('POS settings saved');
    } catch { toast.error('Failed to save settings'); } finally { setSaving(false); }
  };

  const toggle = (key: keyof typeof settings) => setSettings(s => ({ ...s, [key]: !s[key] }));

  const paymentMethods = [
    { key: 'cashEnabled' as const, icon: DollarSign, label: 'Cash', desc: 'Accept cash payments', color: 'text-emerald-600' },
    { key: 'cardEnabled' as const, icon: CreditCard, label: 'Card', desc: 'Accept credit/debit cards', color: 'text-sky-600' },
    { key: 'mobileEnabled' as const, icon: Smartphone, label: 'Mobile Wallet', desc: 'bKash, Nagad, Rocket', color: 'text-purple-600' },
  ];

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Receipt Template */}
      <Card>
        <CardHeader><CardTitle className="text-sm flex items-center gap-2"><Receipt className="size-4 text-emerald-600" /> Receipt Template</CardTitle><CardDescription>Customize receipt header and footer</CardDescription></CardHeader>
        <CardContent className="space-y-4">
          <div><Label>Receipt Header</Label><Input value={settings.receiptHeader} onChange={(e) => setSettings({ ...settings, receiptHeader: e.target.value })} /></div>
          <div><Label>Receipt Footer</Label><Textarea value={settings.receiptFooter} onChange={(e) => setSettings({ ...settings, receiptFooter: e.target.value })} /></div>
          <div className="flex items-center gap-2"><Switch checked={settings.receiptAutoPrint} onCheckedChange={() => toggle('receiptAutoPrint')} /><Label>Auto-print on transaction</Label></div>
        </CardContent>
      </Card>

      {/* Tax */}
      <Card>
        <CardHeader><CardTitle className="text-sm flex items-center gap-2"><DollarSign className="size-4 text-emerald-600" /> Tax Configuration</CardTitle><CardDescription>Configure tax rates</CardDescription></CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-2"><Switch checked={settings.taxEnabled} onCheckedChange={() => toggle('taxEnabled')} /><Label>Enable Tax</Label></div>
          {settings.taxEnabled && (
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Tax Rate (%)</Label><Input type="number" value={settings.taxRate} onChange={(e) => setSettings({ ...settings, taxRate: e.target.value })} /></div>
              <div><Label>Tax Label</Label><Input value={settings.taxLabel} onChange={(e) => setSettings({ ...settings, taxLabel: e.target.value })} /></div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Payment Methods */}
      <Card>
        <CardHeader><CardTitle className="text-sm flex items-center gap-2"><CreditCard className="size-4 text-emerald-600" /> Payment Methods</CardTitle><CardDescription>Enable or disable payment options</CardDescription></CardHeader>
        <CardContent className="space-y-3">
          {paymentMethods.map(pm => (
            <div key={pm.key} className="flex items-center justify-between p-3 rounded-lg border">
              <div className="flex items-center gap-3"><pm.icon className={`size-5 ${pm.color}`} /><div><p className="text-sm font-medium">{pm.label}</p><p className="text-xs text-muted-foreground">{pm.desc}</p></div></div>
              <Switch checked={settings[pm.key]} onCheckedChange={() => toggle(pm.key)} />
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Barcode Scanner */}
      <Card>
        <CardHeader><CardTitle className="text-sm flex items-center gap-2"><ScanBarcode className="size-4 text-emerald-600" /> Barcode Scanner</CardTitle><CardDescription>Configure barcode scanner settings</CardDescription></CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-2"><Switch checked={settings.barcodeEnabled} onCheckedChange={() => toggle('barcodeEnabled')} /><Label>Enable Barcode Scanner</Label></div>
          {settings.barcodeEnabled && <div><Label>Barcode Prefix</Label><Input value={settings.barcodePrefix} onChange={(e) => setSettings({ ...settings, barcodePrefix: e.target.value })} /><p className="text-xs text-muted-foreground mt-1">Prefix used to identify product barcodes</p></div>}
        </CardContent>
      </Card>

      {/* Display Settings */}
      <Card>
        <CardHeader><CardTitle className="text-sm flex items-center gap-2"><Monitor className="size-4 text-emerald-600" /> Display Settings</CardTitle><CardDescription>Configure POS display preferences</CardDescription></CardHeader>
        <CardContent className="space-y-4">
          <div><Label>Display Mode</Label><Select value={settings.displayMode} onValueChange={(v) => setSettings({ ...settings, displayMode: v })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="compact">Compact</SelectItem><SelectItem value="standard">Standard</SelectItem><SelectItem value="large">Large</SelectItem></SelectContent>
          </Select></div>
          <div className="flex items-center gap-2"><Switch checked={settings.showItemImages} onCheckedChange={() => toggle('showItemImages')} /><Label>Show item images</Label></div>
        </CardContent>
      </Card>

      <div className="flex justify-end"><Button onClick={handleSave} disabled={saving}><Save className="size-4 mr-1" /> {saving ? 'Saving...' : 'Save Settings'}</Button></div>
    </div>
  );
}
