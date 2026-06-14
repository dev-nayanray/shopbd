'use client';

import { ChevronUp, ChevronDown, Eye, EyeOff, Settings, Save } from 'lucide-react';
import React from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import type { SectionItem } from './types';

interface HomepageBuilderProps {
  sections: SectionItem[];
  onSectionsChange: (sections: SectionItem[]) => void;
}

export default function HomepageBuilder({ sections, onSectionsChange }: HomepageBuilderProps) {
  const toggleSection = (id: string) => {
    onSectionsChange(sections.map(s => s.id === id ? { ...s, enabled: !s.enabled } : s));
  };

  const moveSection = (id: string, direction: 'up' | 'down') => {
    const index = sections.findIndex(s => s.id === id);
    if ((direction === 'up' && index === 0) || (direction === 'down' && index === sections.length - 1)) return;
    const newSections = [...sections];
    const swapIndex = direction === 'up' ? index - 1 : index + 1;
    [newSections[index], newSections[swapIndex]] = [newSections[swapIndex], newSections[index]];
    onSectionsChange(newSections);
  };

  const updateSectionSetting = (id: string, key: string, value: unknown) => {
    onSectionsChange(sections.map(s =>
      s.id === id ? { ...s, settings: { ...s.settings, [key]: value } } : s
    ));
  };

  const handleSave = async () => {
    try {
      const res = await fetch('/api/saas/tenant-theme/homepage', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sections }),
      });
      if (res.ok) toast.success('Homepage layout saved');
      else toast.error('Failed to save homepage');
    } catch { toast.error('Failed to save homepage'); }
  };

  const getSectionIcon = (type: string) => {
    const icons: Record<string, string> = {
      hero: '🏠', featured: '⭐', categories: '📁', banner: '🖼️',
      flash_deals: '⚡', new_arrivals: '🆕', newsletter: '📧',
    };
    return icons[type] || '📦';
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-medium">Homepage Sections</h3>
          <p className="text-sm text-muted-foreground">Toggle, reorder, and configure homepage sections</p>
        </div>
        <Button onClick={handleSave} className="bg-emerald-600 hover:bg-emerald-700">
          <Save className="h-4 w-4 mr-2" /> Save Layout
        </Button>
      </div>

      <div className="space-y-3">
        {sections.map((section, index) => (
          <Card key={section.id} className={!section.enabled ? 'opacity-60' : ''}>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                {/* Reorder Controls */}
                <div className="flex flex-col gap-1">
                  <Button variant="ghost" size="icon" className="h-6 w-6" disabled={index === 0} onClick={() => moveSection(section.id, 'up')}>
                    <ChevronUp className="h-3 w-3" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-6 w-6" disabled={index === sections.length - 1} onClick={() => moveSection(section.id, 'down')}>
                    <ChevronDown className="h-3 w-3" />
                  </Button>
                </div>

                {/* Section Icon */}
                <span className="text-lg">{getSectionIcon(section.type)}</span>

                {/* Section Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-sm">{section.title}</p>
                    <Badge variant="outline" className="text-xs">{section.type}</Badge>
                  </div>
                </div>

                {/* Toggle */}
                <div className="flex items-center gap-2">
                  <Switch checked={section.enabled} onCheckedChange={() => toggleSection(section.id)} />
                  {section.enabled ? <Eye className="h-4 w-4 text-emerald-500" /> : <EyeOff className="h-4 w-4 text-gray-400" />}
                </div>
              </div>

              {/* Section-specific Settings */}
              {section.enabled && (
                <div className="mt-3 pt-3 border-t">
                  <SectionSettings section={section} onUpdate={(key, value) => updateSectionSetting(section.id, key, value)} />
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function SectionSettings({ section, onUpdate }: { section: SectionItem; onUpdate: (key: string, value: unknown) => void }) {
  switch (section.type) {
    case 'hero':
      return (
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <Label className="text-xs">Headline</Label>
            <Input value={(section.settings.headline as string) || ''} onChange={(e) => onUpdate('headline', e.target.value)} placeholder="Welcome to our store" />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Subheadline</Label>
            <Input value={(section.settings.subheadline as string) || ''} onChange={(e) => onUpdate('subheadline', e.target.value)} placeholder="Discover amazing products" />
          </div>
        </div>
      );
    case 'featured':
      return (
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <Label className="text-xs">Title</Label>
            <Input value={(section.settings.title as string) || ''} onChange={(e) => onUpdate('title', e.target.value)} placeholder="Featured Products" />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Max Products</Label>
            <Input type="number" value={(section.settings.maxProducts as number) || 8} onChange={(e) => onUpdate('maxProducts', parseInt(e.target.value) || 8)} />
          </div>
        </div>
      );
    case 'flash_deals':
      return (
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <Label className="text-xs">Timer Duration (hours)</Label>
            <Input type="number" value={(section.settings.timerHours as number) || 24} onChange={(e) => onUpdate('timerHours', parseInt(e.target.value) || 24)} />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Max Deals</Label>
            <Input type="number" value={(section.settings.maxDeals as number) || 6} onChange={(e) => onUpdate('maxDeals', parseInt(e.target.value) || 6)} />
          </div>
        </div>
      );
    case 'newsletter':
      return (
        <div className="space-y-1">
          <Label className="text-xs">Title</Label>
          <Input value={(section.settings.title as string) || ''} onChange={(e) => onUpdate('title', e.target.value)} placeholder="Subscribe to our newsletter" />
        </div>
      );
    case 'banner':
      return (
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <Label className="text-xs">Banner Text</Label>
            <Input value={(section.settings.bannerText as string) || ''} onChange={(e) => onUpdate('bannerText', e.target.value)} placeholder="Special Offer!" />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Link</Label>
            <Input value={(section.settings.link as string) || ''} onChange={(e) => onUpdate('link', e.target.value)} placeholder="/sale" />
          </div>
        </div>
      );
    default:
      return (
        <div className="space-y-1">
          <Label className="text-xs">Title</Label>
          <Input value={(section.settings.title as string) || section.title} onChange={(e) => onUpdate('title', e.target.value)} />
        </div>
      );
  }
}
