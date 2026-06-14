'use client';

import { MapPin, ToggleLeft, DollarSign, Settings } from 'lucide-react';
import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { REGION_STATUS_COLORS } from './types';
import type { Region } from './types';

const DEMO_REGIONS: Region[] = [
  { id: 'r1', code: 'NA', name: 'North America', status: 'active', marketSize: '$120B', revenue: '$2.4M', countries: 3, currencies: 2, settings: { taxEnabled: true, localFulfillment: true, currency: 'USD' } },
  { id: 'r2', code: 'EU', name: 'Europe', status: 'active', marketSize: '$95B', revenue: '$1.8M', countries: 12, currencies: 3, settings: { taxEnabled: true, localFulfillment: true, currency: 'EUR' } },
  { id: 'r3', code: 'APAC', name: 'Asia Pacific', status: 'active', marketSize: '$150B', revenue: '$0.9M', countries: 8, currencies: 5, settings: { taxEnabled: true, localFulfillment: false, currency: 'SGD' } },
  { id: 'r4', code: 'MEA', name: 'Middle East & Africa', status: 'planned', marketSize: '$45B', revenue: '$0', countries: 5, currencies: 3, settings: { taxEnabled: false, localFulfillment: false, currency: 'AED' } },
  { id: 'r5', code: 'LATAM', name: 'Latin America', status: 'planned', marketSize: '$35B', revenue: '$0', countries: 4, currencies: 2, settings: { taxEnabled: false, localFulfillment: false, currency: 'BRL' } },
];

export function Regions() {
  const [regions, setRegions] = useState<Region[]>(DEMO_REGIONS);

  function toggleStatus(id: string) {
    setRegions((prev) => prev.map((r) => r.id === id ? { ...r, status: r.status === 'active' ? 'planned' as const : 'active' as const } : r));
  }

  function toggleSetting(id: string, key: 'taxEnabled' | 'localFulfillment') {
    setRegions((prev) => prev.map((r) => r.id === id ? { ...r, settings: { ...r.settings, [key]: !r.settings[key] } } : r));
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {regions.map((r) => (
          <Card key={r.id} className={!r.status || r.status === 'planned' ? 'opacity-70' : ''}>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2"><MapPin className="size-4 text-emerald-600" />{r.name}</CardTitle>
                <Badge className={REGION_STATUS_COLORS[r.status]}>{r.status}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="grid grid-cols-2 gap-2">
                <div><span className="text-muted-foreground">Market Size</span><div className="font-semibold">{r.marketSize}</div></div>
                <div><span className="text-muted-foreground">Revenue</span><div className="font-semibold text-emerald-600">{r.revenue}</div></div>
                <div><span className="text-muted-foreground">Countries</span><div className="font-semibold">{r.countries}</div></div>
                <div><span className="text-muted-foreground">Currencies</span><div className="font-semibold">{r.currencies}</div></div>
              </div>
              <div className="pt-2 border-t space-y-2">
                <div className="flex items-center justify-between"><span className="text-muted-foreground flex items-center gap-1"><DollarSign className="size-3" />Tax Engine</span><Switch checked={r.settings.taxEnabled} onCheckedChange={() => toggleSetting(r.id, 'taxEnabled')} /></div>
                <div className="flex items-center justify-between"><span className="text-muted-foreground">Local Fulfillment</span><Switch checked={r.settings.localFulfillment} onCheckedChange={() => toggleSetting(r.id, 'localFulfillment')} /></div>
              </div>
              <Button size="sm" variant="outline" className="w-full mt-2" onClick={() => toggleStatus(r.id)}>
                {r.status === 'active' ? 'Deactivate' : 'Activate'}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default Regions;
