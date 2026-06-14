'use client';

import { Palette, Save, Upload } from 'lucide-react';
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';

const presetColors = [
  { name: 'Emerald', value: '#059669' },
  { name: 'Teal', value: '#0d9488' },
  { name: 'Amber', value: '#d97706' },
  { name: 'Rose', value: '#e11d48' },
  { name: 'Violet', value: '#7c3aed' },
  { name: 'Slate', value: '#475569' },
];

const fonts = [
  { name: 'Inter', value: 'inter' },
  { name: 'Poppins', value: 'poppins' },
  { name: 'Noto Sans Bengali', value: 'noto-sans-bengali' },
  { name: 'Hind Siliguri', value: 'hind-siliguri' },
];

export function BrandingSettings() {
  const [saving, setSaving] = useState(false);
  const [primaryColor, setPrimaryColor] = useState('#059669');
  const [font, setFont] = useState('inter');
  const [logoUrl, setLogoUrl] = useState('');
  const [faviconUrl, setFaviconUrl] = useState('');
  const [customCss, setCustomCss] = useState('');

  const handleSave = async () => { setSaving(true); await new Promise((r) => setTimeout(r, 800)); setSaving(false); };

  return (
    <div className="space-y-6">
      {/* Color & Font */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2"><Palette className="size-4 text-purple-600" /> Theme</CardTitle>
          <CardDescription>Customize your store appearance</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-3">
            <Label>Primary Color</Label>
            <div className="flex items-center gap-3">
              <Input type="color" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} className="w-12 h-10 p-1 cursor-pointer" />
              <Input value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} className="w-32 font-mono" />
            </div>
            <div className="flex gap-2 flex-wrap">
              {presetColors.map((c) => (
                <button
                  key={c.value}
                  className="flex items-center gap-1.5 px-2 py-1 rounded-md border text-xs hover:border-emerald-400 transition-colors"
                  onClick={() => setPrimaryColor(c.value)}
                >
                  <span className="size-3 rounded-full" style={{ backgroundColor: c.value }} />
                  {c.name}
                </button>
              ))}
            </div>
          </div>
          <Separator />
          <div className="space-y-2">
            <Label>Font Family</Label>
            <Select value={font} onValueChange={setFont}>
              <SelectTrigger className="w-56"><SelectValue /></SelectTrigger>
              <SelectContent>
                {fonts.map((f) => <SelectItem key={f.value} value={f.value}>{f.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="rounded-lg border p-4" style={{ borderColor: primaryColor }}>
            <p className="text-sm text-muted-foreground mb-2">Preview</p>
            <div className="space-y-2">
              <Button style={{ backgroundColor: primaryColor }} className="text-white">Primary Button</Button>
              <p style={{ color: primaryColor }} className="text-sm font-medium">Colored text preview</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Logo & Favicon */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Logo & Favicon</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="size-16 rounded-xl flex items-center justify-center border-2 border-dashed border-muted-foreground/30">
              {logoUrl ? <img src={logoUrl} alt="Logo" className="size-12 object-contain" /> : <Upload className="size-6 text-muted-foreground/40" />}
            </div>
            <div className="space-y-1 flex-1">
              <Input placeholder="Logo URL" value={logoUrl} onChange={(e) => setLogoUrl(e.target.value)} />
              <p className="text-xs text-muted-foreground">Recommended: 200×200px PNG</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="size-10 rounded flex items-center justify-center border-2 border-dashed border-muted-foreground/30">
              {faviconUrl ? <img src={faviconUrl} alt="Favicon" className="size-6 object-contain" /> : <Upload className="size-4 text-muted-foreground/40" />}
            </div>
            <div className="flex-1">
              <Input placeholder="Favicon URL" value={faviconUrl} onChange={(e) => setFaviconUrl(e.target.value)} />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Custom CSS */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Custom CSS</CardTitle>
          <CardDescription>Add custom styles to your storefront</CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea rows={6} value={customCss} onChange={(e) => setCustomCss(e.target.value)} placeholder="/* Your custom CSS here */" className="font-mono text-xs" />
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

export default BrandingSettings;
