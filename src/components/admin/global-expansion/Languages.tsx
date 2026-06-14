'use client';

import { Languages as LanguagesIcon, Upload, Download, ArrowRightLeft } from 'lucide-react';
import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { LANGUAGE_STATUS_COLORS } from './types';
import type { Language } from './types';

const DEMO_LANGUAGES: Language[] = [
  { id: 'l1', code: 'en', name: 'English', nativeName: 'English', rtl: false, progress: 100, missingKeys: 0, totalKeys: 2450, status: 'active' },
  { id: 'l2', code: 'fr', name: 'French', nativeName: 'Français', rtl: false, progress: 92, missingKeys: 196, totalKeys: 2450, status: 'active' },
  { id: 'l3', code: 'de', name: 'German', nativeName: 'Deutsch', rtl: false, progress: 88, missingKeys: 294, totalKeys: 2450, status: 'active' },
  { id: 'l4', code: 'ja', name: 'Japanese', nativeName: '日本語', rtl: false, progress: 75, missingKeys: 612, totalKeys: 2450, status: 'in_progress' },
  { id: 'l5', code: 'ar', name: 'Arabic', nativeName: 'العربية', rtl: true, progress: 60, missingKeys: 980, totalKeys: 2450, status: 'in_progress' },
  { id: 'l6', code: 'zh', name: 'Chinese', nativeName: '中文', rtl: false, progress: 45, missingKeys: 1347, totalKeys: 2450, status: 'planned' },
  { id: 'l7', code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', rtl: false, progress: 20, missingKeys: 1960, totalKeys: 2450, status: 'planned' },
];

export function LanguagesTab() {
  const [languages] = useState<Language[]>(DEMO_LANGUAGES);

  const activeCount = languages.filter((l) => l.status === 'active').length;
  const rtlCount = languages.filter((l) => l.rtl).length;

  return (
    <div className="space-y-4">
      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        <Card><CardContent className="p-4 text-center">
          <div className="text-2xl font-bold text-emerald-600">{activeCount}</div>
          <div className="text-xs text-muted-foreground">Active Languages</div>
        </CardContent></Card>
        <Card><CardContent className="p-4 text-center">
          <div className="text-2xl font-bold">{languages.length}</div>
          <div className="text-xs text-muted-foreground">Total Languages</div>
        </CardContent></Card>
        <Card><CardContent className="p-4 text-center">
          <div className="text-2xl font-bold text-amber-600">{rtlCount}</div>
          <div className="text-xs text-muted-foreground">RTL Supported</div>
        </CardContent></Card>
      </div>

      {/* Import/Export */}
      <div className="flex gap-2">
        <Button size="sm" variant="outline"><Upload className="size-3.5 mr-1" />Import Translations</Button>
        <Button size="sm" variant="outline"><Download className="size-3.5 mr-1" />Export Translations</Button>
      </div>

      {/* Language Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {languages.map((lang) => (
          <Card key={lang.id} className={lang.status === 'planned' ? 'opacity-60' : ''}>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2">
                  <LanguagesIcon className="size-4 text-emerald-600" />
                  {lang.name}
                  {lang.rtl && <Badge variant="outline" className="text-[10px]">RTL</Badge>}
                </CardTitle>
                <Badge className={LANGUAGE_STATUS_COLORS[lang.status]}>{lang.status.replace('_', ' ')}</Badge>
              </div>
              <div className="text-xs text-muted-foreground">{lang.nativeName} · {lang.code.toUpperCase()}</div>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between text-sm"><span>Progress</span><span className="font-medium">{lang.progress}%</span></div>
              <Progress value={lang.progress} className="h-2" />
              <div className="text-xs text-muted-foreground">{lang.missingKeys} of {lang.totalKeys} keys missing</div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default LanguagesTab;
