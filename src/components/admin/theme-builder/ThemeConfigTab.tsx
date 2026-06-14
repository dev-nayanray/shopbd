'use client';

import { Save, RotateCcw, Code, Eye } from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Slider } from '@/components/ui/slider';
import { Textarea } from '@/components/ui/textarea';
import type { ThemeConfigData } from './types';

interface ThemeConfigTabProps {
  config: ThemeConfigData;
  onConfigChange: (config: ThemeConfigData) => void;
}

export default function ThemeConfigTab({ config, onConfigChange }: ThemeConfigTabProps) {
  const [showPreview, setShowPreview] = useState(true);

  const updateColor = (key: keyof ThemeConfigData['colors'], value: string) => {
    onConfigChange({ ...config, colors: { ...config.colors, [key]: value } });
  };

  const updateFont = (key: keyof ThemeConfigData['fonts'], value: string) => {
    onConfigChange({ ...config, fonts: { ...config.colors, [key]: value } as ThemeConfigData['fonts'] });
  };

  const handleSave = async () => {
    try {
      const res = await fetch('/api/saas/tenant-theme', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          primaryColor: config.colors.primary,
          secondaryColor: config.colors.secondary,
          accentColor: config.colors.accent,
          backgroundColor: config.colors.background,
          textColor: config.colors.text,
          fontFamily: config.fonts.body,
          headingFont: config.fonts.heading,
          borderRadius: `${config.borderRadius}px`,
          customCSS: config.customCSS || null,
        }),
      });
      if (res.ok) toast.success('Theme configuration saved');
      else toast.error('Failed to save theme');
    } catch { toast.error('Failed to save theme'); }
  };

  const handleReset = () => {
    onConfigChange({
      colors: { primary: '#10b981', secondary: '#f59e0b', accent: '#8b5cf6', background: '#ffffff', text: '#1f2937' },
      fonts: { heading: 'Inter', body: 'Inter' },
      borderRadius: 8,
      customCSS: '',
    });
    toast.success('Theme reset to defaults');
  };

  const cssVars = `:root {
  --color-primary: ${config.colors.primary};
  --color-secondary: ${config.colors.secondary};
  --color-accent: ${config.colors.accent};
  --color-background: ${config.colors.background};
  --color-text: ${config.colors.text};
  --font-heading: ${config.fonts.heading};
  --font-body: ${config.fonts.body};
  --border-radius: ${config.borderRadius}px;
}`;

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Editor Side */}
        <div className="space-y-4">
          {/* Color Scheme */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Color Scheme</CardTitle>
              <CardDescription>Customize your store colors</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                {([
                  ['primary', 'Primary Color'],
                  ['secondary', 'Secondary Color'],
                  ['accent', 'Accent Color'],
                  ['background', 'Background Color'],
                  ['text', 'Text Color'],
                ] as const).map(([key, label]) => (
                  <div key={key} className="space-y-2">
                    <Label>{label}</Label>
                    <div className="flex gap-2">
                      <input
                        type="color"
                        value={config.colors[key]}
                        onChange={(e) => updateColor(key, e.target.value)}
                        className="h-10 w-10 rounded border cursor-pointer"
                      />
                      <Input
                        value={config.colors[key]}
                        onChange={(e) => updateColor(key, e.target.value)}
                        className="flex-1"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Typography */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Typography</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Heading Font</Label>
                  <Select value={config.fonts.heading} onValueChange={(v) => onConfigChange({ ...config, fonts: { ...config.fonts, heading: v } })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Inter">Inter</SelectItem>
                      <SelectItem value="Poppins">Poppins</SelectItem>
                      <SelectItem value="Playfair Display">Playfair Display</SelectItem>
                      <SelectItem value="Montserrat">Montserrat</SelectItem>
                      <SelectItem value="Georgia">Georgia</SelectItem>
                      <SelectItem value="Helvetica">Helvetica</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Body Font</Label>
                  <Select value={config.fonts.body} onValueChange={(v) => onConfigChange({ ...config, fonts: { ...config.fonts, body: v } })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Inter">Inter</SelectItem>
                      <SelectItem value="Roboto">Roboto</SelectItem>
                      <SelectItem value="Open Sans">Open Sans</SelectItem>
                      <SelectItem value="Lato">Lato</SelectItem>
                      <SelectItem value="Arial">Arial</SelectItem>
                      <SelectItem value="Helvetica">Helvetica</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Border Radius */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Border Radius</CardTitle>
              <CardDescription>Adjust the roundness of corners</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <Slider
                  value={[config.borderRadius]}
                  onValueChange={([v]) => onConfigChange({ ...config, borderRadius: v })}
                  min={0}
                  max={24}
                  step={1}
                  className="flex-1"
                />
                <span className="text-sm font-medium w-12 text-right">{config.borderRadius}px</span>
              </div>
              <div className="flex gap-4 mt-4">
                <div className="h-12 w-12 border-2 border-emerald-500" style={{ borderRadius: '0px' }} />
                <div className="h-12 w-12 border-2 border-emerald-500" style={{ borderRadius: '4px' }} />
                <div className="h-12 w-12 border-2 border-emerald-500" style={{ borderRadius: '8px' }} />
                <div className="h-12 w-12 border-2 border-emerald-500" style={{ borderRadius: '12px' }} />
                <div className="h-12 w-12 border-2 border-emerald-500" style={{ borderRadius: '24px' }} />
              </div>
            </CardContent>
          </Card>

          {/* Custom CSS */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Code className="h-4 w-4" /> Custom CSS
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                value={config.customCSS}
                onChange={(e) => onConfigChange({ ...config, customCSS: e.target.value })}
                placeholder="/* Custom CSS rules */"
                rows={5}
                className="font-mono text-sm"
              />
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex gap-2">
            <Button onClick={handleSave} className="bg-emerald-600 hover:bg-emerald-700">
              <Save className="h-4 w-4 mr-2" /> Save Configuration
            </Button>
            <Button variant="outline" onClick={handleReset}>
              <RotateCcw className="h-4 w-4 mr-2" /> Reset
            </Button>
          </div>
        </div>

        {/* Preview Side */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-medium">Live Preview</h3>
            <Button variant="ghost" size="sm" onClick={() => setShowPreview(!showPreview)}>
              <Eye className="h-4 w-4 mr-1" /> {showPreview ? 'Hide' : 'Show'}
            </Button>
          </div>

          {showPreview && (
            <Card className="overflow-hidden">
              {/* Mini Storefront */}
              <div className="border-b">
                {/* Header */}
                <div className="p-3 flex items-center justify-between" style={{ backgroundColor: config.colors.primary }}>
                  <div className="h-4 w-20 rounded bg-white/30" />
                  <div className="flex gap-2">
                    <div className="h-2 w-12 rounded bg-white/20" />
                    <div className="h-2 w-12 rounded bg-white/20" />
                    <div className="h-2 w-12 rounded bg-white/20" />
                  </div>
                </div>
                {/* Hero */}
                <div className="p-6 text-center" style={{ backgroundColor: config.colors.background }}>
                  <h3 className="text-lg font-bold mb-1" style={{ color: config.colors.text, fontFamily: config.fonts.heading }}>Your Store Name</h3>
                  <p className="text-sm mb-3" style={{ color: config.colors.text, opacity: 0.6, fontFamily: config.fonts.body }}>Welcome to our shop</p>
                  <button className="px-4 py-2 text-white text-sm font-medium" style={{ backgroundColor: config.colors.secondary, borderRadius: `${config.borderRadius}px` }}>
                    Shop Now
                  </button>
                </div>
                {/* Products Grid */}
                <div className="p-4 grid grid-cols-3 gap-2" style={{ backgroundColor: '#f9fafb' }}>
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="p-2 bg-white" style={{ borderRadius: `${config.borderRadius}px` }}>
                      <div className="h-16 bg-gray-100 mb-1" style={{ borderRadius: `${Math.max(config.borderRadius - 2, 0)}px` }} />
                      <p className="text-xs font-medium" style={{ color: config.colors.text, fontFamily: config.fonts.body }}>Product {i}</p>
                      <p className="text-xs font-bold" style={{ color: config.colors.accent }}>৳{(i * 500 + 500).toLocaleString()}</p>
                    </div>
                  ))}
                </div>
                {/* Footer */}
                <div className="p-3" style={{ backgroundColor: config.colors.text }}>
                  <p className="text-center text-xs" style={{ color: config.colors.background }}>© 2025 Your Store</p>
                </div>
              </div>

              {/* CSS Variables Preview */}
              <CardContent className="p-4">
                <p className="text-xs font-medium text-muted-foreground mb-2">CSS Variables</p>
                <pre className="text-xs bg-muted p-3 rounded-lg overflow-x-auto">{cssVars}</pre>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
