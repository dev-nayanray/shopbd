'use client';

import { Palette, Eye, RotateCcw } from 'lucide-react';
import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import type { ThemePreset } from './types';

const PRESETS: ThemePreset[] = [
  {
    id: 'modern',
    name: 'Modern',
    description: 'Clean, contemporary design with bold colors',
    preview: '',
    config: { colors: { primary: '#10b981', secondary: '#f59e0b', accent: '#8b5cf6', background: '#ffffff', text: '#1f2937' }, fonts: { heading: 'Inter', body: 'Inter' }, borderRadius: 12, customCSS: '' },
  },
  {
    id: 'classic',
    name: 'Classic',
    description: 'Traditional e-commerce look with warm tones',
    preview: '',
    config: { colors: { primary: '#f59e0b', secondary: '#10b981', accent: '#ef4444', background: '#fafafa', text: '#374151' }, fonts: { heading: 'Georgia', body: 'Arial' }, borderRadius: 4, customCSS: '' },
  },
  {
    id: 'minimal',
    name: 'Minimal',
    description: 'Stripped-back, elegant design',
    preview: '',
    config: { colors: { primary: '#1f2937', secondary: '#6b7280', accent: '#10b981', background: '#ffffff', text: '#111827' }, fonts: { heading: 'Helvetica', body: 'Helvetica' }, borderRadius: 0, customCSS: '' },
  },
];

interface ThemeOverviewProps {
  activeConfig: { colors: { primary: string; secondary: string; accent: string }; borderRadius: number };
  onApplyPreset: (preset: ThemePreset) => void;
}

export default function ThemeOverview({ activeConfig, onApplyPreset }: ThemeOverviewProps) {
  return (
    <div className="space-y-6">
      {/* Active Theme Preview */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Eye className="h-4 w-4" /> Active Theme Preview
          </CardTitle>
          <CardDescription>Current theme configuration</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="border rounded-lg overflow-hidden">
            {/* Mini Header */}
            <div className="p-3 flex items-center justify-between" style={{ backgroundColor: activeConfig.colors.primary }}>
              <div className="flex items-center gap-2">
                <div className="h-4 w-20 rounded bg-white/30" />
              </div>
              <div className="flex items-center gap-2">
                <div className="h-2 w-12 rounded bg-white/20" />
                <div className="h-2 w-12 rounded bg-white/20" />
                <div className="h-2 w-12 rounded bg-white/20" />
              </div>
            </div>
            {/* Mini Hero */}
            <div className="p-6 text-center" style={{ backgroundColor: activeConfig.colors.background }}>
              <div className="h-3 w-40 rounded mx-auto mb-2" style={{ backgroundColor: activeConfig.colors.text, opacity: 0.3 }} />
              <div className="h-2 w-60 rounded mx-auto mb-4" style={{ backgroundColor: activeConfig.colors.text, opacity: 0.15 }} />
              <div className="h-8 w-28 rounded mx-auto" style={{ backgroundColor: activeConfig.colors.secondary, borderRadius: `${activeConfig.borderRadius}px` }} />
            </div>
            {/* Mini Product Grid */}
            <div className="p-4 grid grid-cols-3 gap-2" style={{ backgroundColor: '#f9fafb' }}>
              {[1, 2, 3].map((i) => (
                <div key={i} className="p-2 bg-white rounded" style={{ borderRadius: `${activeConfig.borderRadius}px` }}>
                  <div className="h-10 bg-gray-100 rounded mb-1" />
                  <div className="h-2 w-12 bg-gray-200 rounded mb-1" />
                  <div className="h-2 w-8 rounded" style={{ backgroundColor: activeConfig.colors.accent, opacity: 0.5 }} />
                </div>
              ))}
            </div>
            {/* Mini Footer */}
            <div className="p-3" style={{ backgroundColor: activeConfig.colors.text }}>
              <div className="flex justify-center gap-2">
                <div className="h-2 w-16 rounded bg-white/20" />
                <div className="h-2 w-16 rounded bg-white/20" />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Customization Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Palette className="h-4 w-4 text-emerald-600" />
              <p className="font-medium text-sm">Colors</p>
            </div>
            <div className="flex gap-2">
              <div className="h-6 w-6 rounded-full border" style={{ backgroundColor: activeConfig.colors.primary }} />
              <div className="h-6 w-6 rounded-full border" style={{ backgroundColor: activeConfig.colors.secondary }} />
              <div className="h-6 w-6 rounded-full border" style={{ backgroundColor: activeConfig.colors.accent }} />
            </div>
            <p className="text-xs text-muted-foreground mt-2">Customize in Theme Config</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="h-4 w-4 rounded border-2" style={{ borderColor: activeConfig.colors.primary, borderRadius: `${activeConfig.borderRadius}px` }} />
              <p className="font-medium text-sm">Layout</p>
            </div>
            <p className="text-sm">Border Radius: {activeConfig.borderRadius}px</p>
            <p className="text-xs text-muted-foreground mt-1">Adjust in Theme Config</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-sm font-bold" style={{ color: activeConfig.colors.primary }}>Aa</span>
              <p className="font-medium text-sm">Typography</p>
            </div>
            <p className="text-xs text-muted-foreground">Configure fonts in Theme Config</p>
          </CardContent>
        </Card>
      </div>

      {/* Theme Presets */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Theme Presets</CardTitle>
          <CardDescription>Quick start with pre-designed themes</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-3">
            {PRESETS.map((preset) => (
              <div key={preset.id} className="border rounded-lg overflow-hidden">
                {/* Preset Preview */}
                <div className="h-24 p-3" style={{ backgroundColor: preset.config.colors.background }}>
                  <div className="h-3 w-20 rounded mb-2" style={{ backgroundColor: preset.config.colors.text, opacity: 0.3 }} />
                  <div className="flex gap-2 mb-2">
                    <div className="h-8 flex-1 bg-gray-100 rounded" style={{ borderRadius: `${preset.config.borderRadius}px` }} />
                    <div className="h-8 flex-1 bg-gray-100 rounded" style={{ borderRadius: `${preset.config.borderRadius}px` }} />
                  </div>
                  <div className="flex gap-1">
                    <div className="h-4 w-4 rounded-full" style={{ backgroundColor: preset.config.colors.primary }} />
                    <div className="h-4 w-4 rounded-full" style={{ backgroundColor: preset.config.colors.secondary }} />
                    <div className="h-4 w-4 rounded-full" style={{ backgroundColor: preset.config.colors.accent }} />
                  </div>
                </div>
                <div className="p-3">
                  <div className="flex items-center justify-between">
                    <p className="font-medium text-sm">{preset.name}</p>
                    <Badge variant="secondary" className="text-xs">{preset.config.borderRadius}px radius</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{preset.description}</p>
                  <Button
                    size="sm"
                    className="mt-2 w-full bg-emerald-600 hover:bg-emerald-700"
                    onClick={() => onApplyPreset(preset)}
                  >
                    Apply Preset
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
