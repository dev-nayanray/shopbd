'use client';

import { Save, Plus, Trash2, Image } from 'lucide-react';
import React from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import type { HeaderConfig } from './types';

interface HeaderBuilderProps {
  config: HeaderConfig;
  onConfigChange: (config: HeaderConfig) => void;
}

export default function HeaderBuilder({ config, onConfigChange }: HeaderBuilderProps) {
  const addNavItem = () => {
    onConfigChange({
      ...config,
      navigationItems: [...config.navigationItems, { label: 'New Link', url: '/' }],
    });
  };

  const removeNavItem = (index: number) => {
    onConfigChange({
      ...config,
      navigationItems: config.navigationItems.filter((_, i) => i !== index),
    });
  };

  const updateNavItem = (index: number, key: 'label' | 'url', value: string) => {
    const items = [...config.navigationItems];
    items[index] = { ...items[index], [key]: value };
    onConfigChange({ ...config, navigationItems: items });
  };

  const handleSave = async () => {
    try {
      const res = await fetch('/api/saas/tenant-theme/header', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });
      if (res.ok) toast.success('Header configuration saved');
      else toast.error('Failed to save header');
    } catch { toast.error('Failed to save header'); }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button onClick={handleSave} className="bg-emerald-600 hover:bg-emerald-700">
          <Save className="h-4 w-4 mr-2" /> Save Header
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Editor */}
        <div className="space-y-4">
          {/* Logo */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Logo</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2">
                <Label>Logo URL</Label>
                <div className="flex gap-2">
                  <Input value={config.logo} onChange={(e) => onConfigChange({ ...config, logo: e.target.value })} placeholder="https://..." />
                  <Button variant="outline" size="icon"><Image className="h-4 w-4" /></Button>
                </div>
              </div>
              {config.logo && (
                <div className="p-3 bg-muted rounded-lg">
                  <img src={config.logo} alt="Logo" className="h-8 object-contain" />
                </div>
              )}
            </CardContent>
          </Card>

          {/* Navigation Menu */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Navigation Menu</CardTitle>
                <Button variant="outline" size="sm" onClick={addNavItem}>
                  <Plus className="h-4 w-4 mr-1" /> Add Item
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {config.navigationItems.map((item, i) => (
                  <div key={i} className="flex items-center gap-2 p-2 border rounded-lg">
                    <div className="flex-1 grid grid-cols-2 gap-2">
                      <Input value={item.label} onChange={(e) => updateNavItem(i, 'label', e.target.value)} placeholder="Label" className="h-8 text-sm" />
                      <Input value={item.url} onChange={(e) => updateNavItem(i, 'url', e.target.value)} placeholder="/path" className="h-8 text-sm" />
                    </div>
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => removeNavItem(i)}>
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                ))}
                {config.navigationItems.length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-4">No navigation items</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Feature Toggles */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Features</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Search Bar</p>
                  <p className="text-xs text-muted-foreground">Show search in header</p>
                </div>
                <Switch checked={config.searchBar} onCheckedChange={(v) => onConfigChange({ ...config, searchBar: v })} />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Cart Icon</p>
                  <p className="text-xs text-muted-foreground">Show shopping cart in header</p>
                </div>
                <Switch checked={config.cartIcon} onCheckedChange={(v) => onConfigChange({ ...config, cartIcon: v })} />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Sticky Header</p>
                  <p className="text-xs text-muted-foreground">Keep header visible on scroll</p>
                </div>
                <Switch checked={config.stickyHeader} onCheckedChange={(v) => onConfigChange({ ...config, stickyHeader: v })} />
              </div>
            </CardContent>
          </Card>

          {/* Announcement Bar */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Announcement Bar</CardTitle>
              <CardDescription>Display a notice at the top of the page</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-sm">Enable Announcement</Label>
                <Switch checked={config.announcementBar.enabled} onCheckedChange={(v) => onConfigChange({ ...config, announcementBar: { ...config.announcementBar, enabled: v } })} />
              </div>
              {config.announcementBar.enabled && (
                <>
                  <div className="space-y-2">
                    <Label>Text</Label>
                    <Input value={config.announcementBar.text} onChange={(e) => onConfigChange({ ...config, announcementBar: { ...config.announcementBar, text: e.target.value } })} placeholder="Special offer!" />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Background Color</Label>
                      <div className="flex gap-2">
                        <input type="color" value={config.announcementBar.backgroundColor} onChange={(e) => onConfigChange({ ...config, announcementBar: { ...config.announcementBar, backgroundColor: e.target.value } })} className="h-10 w-10 rounded border cursor-pointer" />
                        <Input value={config.announcementBar.backgroundColor} onChange={(e) => onConfigChange({ ...config, announcementBar: { ...config.announcementBar, backgroundColor: e.target.value } })} />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Link</Label>
                      <Input value={config.announcementBar.link} onChange={(e) => onConfigChange({ ...config, announcementBar: { ...config.announcementBar, link: e.target.value } })} placeholder="/sale" />
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Preview */}
        <div className="space-y-4">
          <h3 className="font-medium">Header Preview</h3>
          <Card className="overflow-hidden">
            {/* Announcement Bar */}
            {config.announcementBar.enabled && (
              <div className="px-4 py-2 text-center text-xs text-white" style={{ backgroundColor: config.announcementBar.backgroundColor }}>
                {config.announcementBar.text || 'Announcement'}
              </div>
            )}
            {/* Header */}
            <div className="p-3 flex items-center justify-between border-b">
              <div className="flex items-center gap-2">
                {config.logo ? (
                  <img src={config.logo} alt="Logo" className="h-6 object-contain" />
                ) : (
                  <div className="h-6 w-16 bg-emerald-500 rounded text-white text-xs flex items-center justify-center">Logo</div>
                )}
              </div>
              <div className="flex items-center gap-3">
                {config.navigationItems.slice(0, 4).map((item, i) => (
                  <span key={i} className="text-xs text-muted-foreground">{item.label}</span>
                ))}
              </div>
              <div className="flex items-center gap-2">
                {config.searchBar && <span className="text-xs">🔍</span>}
                {config.cartIcon && <span className="text-xs">🛒</span>}
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
