'use client';

import { Save, Plus, Trash2 } from 'lucide-react';
import React from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import type { FooterConfig } from './types';

interface FooterBuilderProps {
  config: FooterConfig;
  onConfigChange: (config: FooterConfig) => void;
}

export default function FooterBuilder({ config, onConfigChange }: FooterBuilderProps) {
  const addColumn = () => {
    const newColumns = [...config.columnData, { title: 'New Column', type: 'links' as const, content: '' }];
    onConfigChange({ ...config, columns: config.columns + 1, columnData: newColumns });
  };

  const removeColumn = (index: number) => {
    const newColumns = config.columnData.filter((_, i) => i !== index);
    onConfigChange({ ...config, columns: Math.max(1, config.columns - 1), columnData: newColumns });
  };

  const updateColumn = (index: number, key: string, value: string) => {
    const newColumns = [...config.columnData];
    newColumns[index] = { ...newColumns[index], [key]: value };
    onConfigChange({ ...config, columnData: newColumns });
  };

  const addSocialLink = () => {
    onConfigChange({ ...config, socialLinks: [...config.socialLinks, { platform: 'facebook', url: '' }] });
  };

  const removeSocialLink = (index: number) => {
    onConfigChange({ ...config, socialLinks: config.socialLinks.filter((_, i) => i !== index) });
  };

  const updateSocialLink = (index: number, key: string, value: string) => {
    const links = [...config.socialLinks];
    links[index] = { ...links[index], [key]: value };
    onConfigChange({ ...config, socialLinks: links });
  };

  const handleSave = async () => {
    try {
      const res = await fetch('/api/saas/tenant-theme/footer', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });
      if (res.ok) toast.success('Footer configuration saved');
      else toast.error('Failed to save footer');
    } catch { toast.error('Failed to save footer'); }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button onClick={handleSave} className="bg-emerald-600 hover:bg-emerald-700">
          <Save className="h-4 w-4 mr-2" /> Save Footer
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Editor */}
        <div className="space-y-4">
          {/* Column Layout */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base">Column Layout</CardTitle>
                  <CardDescription>Configure footer columns (1-4)</CardDescription>
                </div>
                <Button variant="outline" size="sm" onClick={addColumn} disabled={config.columns >= 4}>
                  <Plus className="h-4 w-4 mr-1" /> Add Column
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {config.columnData.map((col, i) => (
                <div key={i} className="p-3 border rounded-lg space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Column {i + 1}</span>
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => removeColumn(i)} disabled={config.columns <= 1}>
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <div className="space-y-1">
                      <Label className="text-xs">Title</Label>
                      <Input value={col.title} onChange={(e) => updateColumn(i, 'title', e.target.value)} className="h-8 text-sm" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Content Type</Label>
                      <Select value={col.type} onValueChange={(v) => updateColumn(i, 'type', v)}>
                        <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="links">Links</SelectItem>
                          <SelectItem value="text">Text</SelectItem>
                          <SelectItem value="social">Social</SelectItem>
                          <SelectItem value="newsletter">Newsletter</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Content</Label>
                    <Input value={col.content} onChange={(e) => updateColumn(i, 'content', e.target.value)} placeholder={col.type === 'links' ? 'Link1|/url1, Link2|/url2' : 'Content text'} className="h-8 text-sm" />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Social Media Links */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Social Media Links</CardTitle>
                <Button variant="outline" size="sm" onClick={addSocialLink}>
                  <Plus className="h-4 w-4 mr-1" /> Add
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {config.socialLinks.map((link, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <Select value={link.platform} onValueChange={(v) => updateSocialLink(i, 'platform', v)}>
                      <SelectTrigger className="w-[120px] h-8 text-sm"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="facebook">Facebook</SelectItem>
                        <SelectItem value="instagram">Instagram</SelectItem>
                        <SelectItem value="twitter">Twitter</SelectItem>
                        <SelectItem value="youtube">YouTube</SelectItem>
                        <SelectItem value="linkedin">LinkedIn</SelectItem>
                      </SelectContent>
                    </Select>
                    <Input value={link.url} onChange={(e) => updateSocialLink(i, 'url', e.target.value)} placeholder="https://..." className="h-8 text-sm flex-1" />
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => removeSocialLink(i)}>
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Payment Icons & Copyright */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Footer Bottom</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2">
                <Label>Payment Icons</Label>
                <Input value={config.paymentIcons.join(', ')} onChange={(e) => onConfigChange({ ...config, paymentIcons: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })} placeholder="visa, mastercard, bkash" />
              </div>
              <div className="space-y-2">
                <Label>Copyright Text</Label>
                <Input value={config.copyrightText} onChange={(e) => onConfigChange({ ...config, copyrightText: e.target.value })} placeholder="© 2025 Your Store. All rights reserved." />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Preview */}
        <div className="space-y-4">
          <h3 className="font-medium">Footer Preview</h3>
          <Card className="overflow-hidden">
            <div className="bg-gray-900 text-white p-6">
              {/* Columns */}
              <div className={`grid gap-4 mb-6`} style={{ gridTemplateColumns: `repeat(${Math.min(config.columns, 4)}, 1fr)` }}>
                {config.columnData.map((col, i) => (
                  <div key={i}>
                    <h4 className="font-medium text-sm mb-2">{col.title || `Column ${i + 1}`}</h4>
                    {col.type === 'links' && (
                      <div className="space-y-1">
                        {(col.content || 'Link 1, Link 2, Link 3').split(',').slice(0, 3).map((link, j) => (
                          <p key={j} className="text-xs text-gray-400">{link.split('|')[0].trim()}</p>
                        ))}
                      </div>
                    )}
                    {col.type === 'text' && <p className="text-xs text-gray-400">{col.content || 'Text content...'}</p>}
                    {col.type === 'social' && (
                      <div className="flex gap-2">
                        {['FB', 'IG', 'TW'].map((s, j) => (
                          <div key={j} className="h-6 w-6 bg-gray-700 rounded flex items-center justify-center text-xs">{s}</div>
                        ))}
                      </div>
                    )}
                    {col.type === 'newsletter' && (
                      <div className="flex gap-1">
                        <div className="h-6 flex-1 bg-gray-700 rounded text-xs flex items-center px-2 text-gray-400">Email</div>
                        <div className="h-6 w-12 bg-emerald-600 rounded text-xs flex items-center justify-center">Go</div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <Separator className="bg-gray-700 mb-4" />
              {/* Social Links */}
              {config.socialLinks.length > 0 && (
                <div className="flex gap-2 mb-4">
                  {config.socialLinks.map((link, i) => (
                    <div key={i} className="h-7 w-7 bg-gray-700 rounded-full flex items-center justify-center text-xs capitalize">
                      {link.platform.charAt(0).toUpperCase()}
                    </div>
                  ))}
                </div>
              )}
              {/* Payment Icons */}
              {config.paymentIcons.length > 0 && (
                <div className="flex gap-2 mb-4">
                  {config.paymentIcons.map((icon, i) => (
                    <div key={i} className="h-5 px-2 bg-gray-700 rounded text-xs flex items-center capitalize">{icon}</div>
                  ))}
                </div>
              )}
              {/* Copyright */}
              <p className="text-xs text-gray-500 text-center">{config.copyrightText || '© 2025 Your Store'}</p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
