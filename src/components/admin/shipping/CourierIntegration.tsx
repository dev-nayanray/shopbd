'use client';

import {
  Truck,
  Settings,
  TestTube,
  BarChart3,

  CheckCircle2,
  XCircle,
  Loader2,
} from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import type { CourierConfig } from './types';

const DEFAULT_COURIERS: CourierConfig[] = [
  {
    id: 'pathao',
    name: 'Pathao',
    slug: 'pathao',
    enabled: true,
    apiCredentials: { apiKey: '', apiSecret: '', baseUrl: 'https://api-hermes.pathao.com' },
    serviceAreas: ['Dhaka', 'Chittagong', 'Sylhet', 'Rajshahi', 'Khulna', 'Barisal', 'Rangpur', 'Mymensingh'],
    rateConfig: { insideDhaka: 60, outsideDhaka: 120, codCharge: 1 },
    performance: { totalDelivered: 486, avgDeliveryDays: 2.1, failedRate: 2.3, returnRate: 1.8 },
  },
  {
    id: 'redx',
    name: 'RedX',
    slug: 'redx',
    enabled: true,
    apiCredentials: { apiKey: '', apiSecret: '', baseUrl: 'https://openapi.redx.com.bd/v1' },
    serviceAreas: ['Dhaka', 'Chittagong', 'Sylhet', 'Rajshahi'],
    rateConfig: { insideDhaka: 60, outsideDhaka: 100, codCharge: 1.5 },
    performance: { totalDelivered: 378, avgDeliveryDays: 2.5, failedRate: 3.1, returnRate: 2.2 },
  },
  {
    id: 'steadfast',
    name: 'SteadFast',
    slug: 'steadfast',
    enabled: false,
    apiCredentials: { apiKey: '', apiSecret: '', baseUrl: 'https://portal.packstead.com/api' },
    serviceAreas: ['Dhaka', 'Chittagong'],
    rateConfig: { insideDhaka: 55, outsideDhaka: 110, codCharge: 1 },
    performance: { totalDelivered: 312, avgDeliveryDays: 1.9, failedRate: 1.5, returnRate: 1.1 },
  },
  {
    id: 'custom',
    name: 'Custom Courier',
    slug: 'custom',
    enabled: false,
    apiCredentials: { apiKey: '', apiSecret: '', baseUrl: '' },
    serviceAreas: [],
    rateConfig: { insideDhaka: 0, outsideDhaka: 0, codCharge: 0 },
    performance: { totalDelivered: 0, avgDeliveryDays: 0, failedRate: 0, returnRate: 0 },
  },
];

function CourierCard({
  courier,
  onToggle,
  onEdit,
  onTest,
  testing,
}: {
  courier: CourierConfig;
  onToggle: (id: string) => void;
  onEdit: (courier: CourierConfig) => void;
  onTest: (id: string) => void;
  testing: boolean;
}) {
  const successRate = courier.performance.totalDelivered > 0
    ? ((courier.performance.totalDelivered - courier.performance.totalDelivered * courier.performance.failedRate / 100) / courier.performance.totalDelivered * 100).toFixed(1)
    : '0';

  const courierColors: Record<string, string> = {
    pathao: 'from-emerald-500 to-emerald-600',
    redx: 'from-amber-500 to-amber-600',
    steadfast: 'from-purple-500 to-purple-600',
    custom: 'from-gray-500 to-gray-600',
  };

  const courierIcons: Record<string, string> = {
    pathao: '🟢',
    redx: '🔴',
    steadfast: '🟣',
    custom: '⚙️',
  };

  return (
    <Card className={`relative overflow-hidden transition-all ${courier.enabled ? 'ring-1 ring-emerald-500/30' : 'opacity-80'}`}>
      <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${courierColors[courier.slug] || courierColors.custom}`} />
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl">{courierIcons[courier.slug] || '📦'}</span>
            <div>
              <CardTitle className="text-base">{courier.name}</CardTitle>
              <CardDescription className="text-xs">
                {courier.serviceAreas.length > 0
                  ? `${courier.serviceAreas.length} service areas`
                  : 'No service areas configured'}
              </CardDescription>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={courier.enabled ? 'default' : 'secondary'} className="text-xs">
              {courier.enabled ? 'Active' : 'Inactive'}
            </Badge>
            <Switch
              checked={courier.enabled}
              onCheckedChange={() => onToggle(courier.id)}
            />
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Rate Config */}
        <div>
          <p className="text-xs font-medium text-muted-foreground mb-2">Rate Configuration</p>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="p-2 rounded-md bg-muted/50">
              <p className="text-xs text-muted-foreground">Inside Dhaka</p>
              <p className="text-sm font-semibold">৳{courier.rateConfig.insideDhaka}</p>
            </div>
            <div className="p-2 rounded-md bg-muted/50">
              <p className="text-xs text-muted-foreground">Outside Dhaka</p>
              <p className="text-sm font-semibold">৳{courier.rateConfig.outsideDhaka}</p>
            </div>
            <div className="p-2 rounded-md bg-muted/50">
              <p className="text-xs text-muted-foreground">COD Charge</p>
              <p className="text-sm font-semibold">{courier.rateConfig.codCharge}%</p>
            </div>
          </div>
        </div>

        {/* Performance */}
        {courier.performance.totalDelivered > 0 && (
          <div>
            <p className="text-xs font-medium text-muted-foreground mb-2">Performance</p>
            <div className="grid grid-cols-2 gap-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="size-4 text-emerald-500" />
                <div>
                  <p className="text-xs text-muted-foreground">Success Rate</p>
                  <p className="text-sm font-semibold">{successRate}%</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <BarChart3 className="size-4 text-blue-500" />
                <div>
                  <p className="text-xs text-muted-foreground">Avg Delivery</p>
                  <p className="text-sm font-semibold">{courier.performance.avgDeliveryDays} days</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <XCircle className="size-4 text-red-500" />
                <div>
                  <p className="text-xs text-muted-foreground">Failed Rate</p>
                  <p className="text-sm font-semibold">{courier.performance.failedRate}%</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Truck className="size-4 text-amber-500" />
                <div>
                  <p className="text-xs text-muted-foreground">Return Rate</p>
                  <p className="text-sm font-semibold">{courier.performance.returnRate}%</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Service Areas */}
        {courier.serviceAreas.length > 0 && (
          <div>
            <p className="text-xs font-medium text-muted-foreground mb-1.5">Service Areas</p>
            <div className="flex flex-wrap gap-1">
              {courier.serviceAreas.map((area) => (
                <Badge key={area} variant="outline" className="text-xs">{area}</Badge>
              ))}
            </div>
          </div>
        )}

        <Separator />

        {/* Actions */}
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="flex-1" onClick={() => onEdit(courier)}>
            <Settings className="size-3.5 mr-1" /> Configure
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="flex-1"
            onClick={() => onTest(courier.id)}
            disabled={testing || !courier.enabled}
          >
            {testing ? <Loader2 className="size-3.5 mr-1 animate-spin" /> : <TestTube className="size-3.5 mr-1" />}
            Test
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export function CourierIntegration() {
  const [couriers, setCouriers] = useState<CourierConfig[]>(DEFAULT_COURIERS);
  const [editCourier, setEditCourier] = useState<CourierConfig | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [testingId, setTestingId] = useState<string | null>(null);

  // Edit form
  const [editApiKey, setEditApiKey] = useState('');
  const [editApiSecret, setEditApiSecret] = useState('');
  const [editBaseUrl, setEditBaseUrl] = useState('');
  const [editInsideDhaka, setEditInsideDhaka] = useState('60');
  const [editOutsideDhaka, setEditOutsideDhaka] = useState('120');
  const [editCodCharge, setEditCodCharge] = useState('1');

  function handleToggle(id: string) {
    setCouriers((prev) =>
      prev.map((c) => (c.id === id ? { ...c, enabled: !c.enabled } : c))
    );
    const courier = couriers.find((c) => c.id === id);
    toast.success(`${courier?.name} ${courier?.enabled ? 'disabled' : 'enabled'}`);
  }

  function handleEdit(courier: CourierConfig) {
    setEditCourier(courier);
    setEditApiKey(courier.apiCredentials.apiKey);
    setEditApiSecret(courier.apiCredentials.apiSecret);
    setEditBaseUrl(courier.apiCredentials.baseUrl);
    setEditInsideDhaka(String(courier.rateConfig.insideDhaka));
    setEditOutsideDhaka(String(courier.rateConfig.outsideDhaka));
    setEditCodCharge(String(courier.rateConfig.codCharge));
    setEditOpen(true);
  }

  function handleSaveEdit() {
    if (!editCourier) return;
    setCouriers((prev) =>
      prev.map((c) =>
        c.id === editCourier.id
          ? {
              ...c,
              apiCredentials: {
                apiKey: editApiKey,
                apiSecret: editApiSecret,
                baseUrl: editBaseUrl,
              },
              rateConfig: {
                insideDhaka: parseFloat(editInsideDhaka) || 0,
                outsideDhaka: parseFloat(editOutsideDhaka) || 0,
                codCharge: parseFloat(editCodCharge) || 0,
              },
            }
          : c
      )
    );
    setEditOpen(false);
    toast.success(`${editCourier.name} configuration saved`);
  }

  async function handleTest(id: string) {
    setTestingId(id);
    try {
      const courier = couriers.find((c) => c.id === id);
      const endpoint = `/api/shipping/${id === 'steadfast' ? 'steadfast' : id === 'redx' ? 'redx' : 'pathao'}`;
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'get_cities' }),
      });
      if (res.ok) {
        toast.success(`${courier?.name} connection successful!`);
      } else {
        toast.error(`${courier?.name} connection failed`);
      }
    } catch {
      toast.error('Connection test failed');
    } finally {
      setTestingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Courier Partners</h3>
          <p className="text-sm text-muted-foreground">Configure delivery partners and manage API integrations</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {couriers.map((courier) => (
          <CourierCard
            key={courier.id}
            courier={courier}
            onToggle={handleToggle}
            onEdit={handleEdit}
            onTest={handleTest}
            testing={testingId === courier.id}
          />
        ))}
      </div>

      {/* Edit Config Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Configure {editCourier?.name}</DialogTitle>
            <DialogDescription>Set API credentials and rate configuration</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-3">
              <Label className="text-sm font-medium">API Credentials</Label>
              <div className="space-y-2">
                <Input placeholder="API Key" value={editApiKey} onChange={(e) => setEditApiKey(e.target.value)} />
                <Input placeholder="API Secret" type="password" value={editApiSecret} onChange={(e) => setEditApiSecret(e.target.value)} />
                <Input placeholder="Base URL" value={editBaseUrl} onChange={(e) => setEditBaseUrl(e.target.value)} />
              </div>
            </div>
            <Separator />
            <div className="space-y-3">
              <Label className="text-sm font-medium">Rate Configuration</Label>
              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground">Inside Dhaka (৳)</Label>
                  <Input type="number" value={editInsideDhaka} onChange={(e) => setEditInsideDhaka(e.target.value)} />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground">Outside Dhaka (৳)</Label>
                  <Input type="number" value={editOutsideDhaka} onChange={(e) => setEditOutsideDhaka(e.target.value)} />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground">COD Charge (%)</Label>
                  <Input type="number" step="0.1" value={editCodCharge} onChange={(e) => setEditCodCharge(e.target.value)} />
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleSaveEdit}>Save Configuration</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default CourierIntegration;
