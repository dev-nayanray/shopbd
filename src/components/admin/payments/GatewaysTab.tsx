'use client';

import {
  Settings2,
  Eye,
  EyeOff,
  TestTube,
  CheckCircle2,
  XCircle,
  Loader2,
} from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { GATEWAY_CONFIG, type GatewayConfig } from './types';

const DEFAULT_GATEWAYS: GatewayConfig[] = [
  {
    id: 'gw-stripe',
    name: 'Stripe',
    key: 'stripe',
    enabled: false,
    mode: 'sandbox',
    apiKey: '',
    secretKey: '',
    extraConfig: {},
    lastTested: null,
    testStatus: null,
  },
  {
    id: 'gw-paypal',
    name: 'PayPal',
    key: 'paypal',
    enabled: false,
    mode: 'sandbox',
    apiKey: '',
    secretKey: '',
    extraConfig: {},
    lastTested: null,
    testStatus: null,
  },
  {
    id: 'gw-bkash',
    name: 'bKash',
    key: 'bkash',
    enabled: false,
    mode: 'sandbox',
    apiKey: '',
    secretKey: '',
    extraConfig: { username: '', appKey: '' },
    lastTested: null,
    testStatus: null,
  },
  {
    id: 'gw-nagad',
    name: 'Nagad',
    key: 'nagad',
    enabled: false,
    mode: 'sandbox',
    apiKey: '',
    secretKey: '',
    extraConfig: { merchantId: '' },
    lastTested: null,
    testStatus: null,
  },
  {
    id: 'gw-sslcommerz',
    name: 'SSLCommerz',
    key: 'sslcommerz',
    enabled: false,
    mode: 'sandbox',
    apiKey: '',
    secretKey: '',
    extraConfig: { storeId: '' },
    lastTested: null,
    testStatus: null,
  },
  {
    id: 'gw-rocket',
    name: 'Rocket',
    key: 'rocket',
    enabled: false,
    mode: 'sandbox',
    apiKey: '',
    secretKey: '',
    extraConfig: {},
    lastTested: null,
    testStatus: null,
  },
];

export function GatewaysTab() {
  const [gateways, setGateways] = useState<GatewayConfig[]>(DEFAULT_GATEWAYS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [testing, setTesting] = useState<string | null>(null);
  const [showSecrets, setShowSecrets] = useState<Record<string, boolean>>({});
  const [expandedGateway, setExpandedGateway] = useState<string | null>(null);

  useEffect(() => {
    fetchGateways();
  }, []);

  async function fetchGateways() {
    setLoading(true);
    try {
      const res = await fetch('/api/payments/gateways');
      if (res.ok) {
        const json = await res.json();
        if (json.data && json.data.length > 0) {
          setGateways(json.data);
        }
      }
    } catch (error) {
      console.error('Failed to fetch gateways:', error);
    } finally {
      setLoading(false);
    }
  }

  async function saveGateway(gw: GatewayConfig) {
    setSaving(gw.key);
    try {
      const res = await fetch('/api/payments/gateways', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(gw),
      });
      if (res.ok) {
        toast.success(`${gw.name} configuration saved`);
        fetchGateways();
      } else {
        toast.error('Failed to save configuration');
      }
    } catch {
      toast.error('Failed to save configuration');
    } finally {
      setSaving(null);
    }
  }

  async function testConnection(gw: GatewayConfig) {
    setTesting(gw.key);
    try {
      const res = await fetch('/api/payments/gateways', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'test', gateway: gw.key }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setGateways((prev) =>
          prev.map((g) =>
            g.key === gw.key ? { ...g, testStatus: 'success', lastTested: new Date().toISOString() } : g
          )
        );
        toast.success(`${gw.name} connection successful`);
      } else {
        setGateways((prev) =>
          prev.map((g) =>
            g.key === gw.key ? { ...g, testStatus: 'failed', lastTested: new Date().toISOString() } : g
          )
        );
        toast.error(`${gw.name} connection failed: ${json.error || 'Unknown error'}`);
      }
    } catch {
      setGateways((prev) =>
        prev.map((g) =>
          g.key === gw.key ? { ...g, testStatus: 'failed', lastTested: new Date().toISOString() } : g
        )
      );
      toast.error(`${gw.name} connection failed`);
    } finally {
      setTesting(null);
    }
  }

  const updateGateway = useCallback((key: string, updates: Partial<GatewayConfig>) => {
    setGateways((prev) => prev.map((g) => (g.key === key ? { ...g, ...updates } : g)));
  }, []);

  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <Skeleton className="h-6 w-24 mb-4" />
              <Skeleton className="h-4 w-full mb-2" />
              <Skeleton className="h-4 w-full mb-2" />
              <Skeleton className="h-4 w-3/4" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {gateways.map((gw) => {
        const config = GATEWAY_CONFIG[gw.key];
        const isExpanded = expandedGateway === gw.key;
        return (
          <Card
            key={gw.key}
            className={`relative overflow-hidden transition-all ${
              gw.enabled ? 'border-emerald-200 dark:border-emerald-900/50' : ''
            }`}
          >
            {/* Status indicator bar */}
            <div
              className={`absolute top-0 left-0 right-0 h-1 ${
                gw.enabled
                  ? 'bg-gradient-to-r from-emerald-500 to-emerald-600'
                  : 'bg-gray-200 dark:bg-gray-800'
              }`}
            />

            <CardHeader className="pb-3 pt-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className={`flex size-10 items-center justify-center rounded-lg ${config?.bgColor || 'bg-gray-100'} ${config?.darkBgColor || 'dark:bg-gray-900/30'}`}
                  >
                    <span className="text-lg">{config?.icon || '💳'}</span>
                  </div>
                  <div>
                    <CardTitle className="text-base">{gw.name}</CardTitle>
                    <div className="flex items-center gap-2 mt-0.5">
                      <Badge
                        variant="secondary"
                        className={`text-[10px] ${
                          gw.mode === 'live'
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400'
                            : 'bg-amber-100 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400'
                        }`}
                      >
                        {gw.mode === 'live' ? 'LIVE' : 'SANDBOX'}
                      </Badge>
                      {gw.testStatus && (
                        <Badge
                          variant="secondary"
                          className={`text-[10px] ${
                            gw.testStatus === 'success'
                              ? 'bg-green-100 text-green-700 dark:bg-green-950/30 dark:text-green-400'
                              : 'bg-red-100 text-red-700 dark:bg-red-950/30 dark:text-red-400'
                          }`}
                        >
                          {gw.testStatus === 'success' ? (
                            <><CheckCircle2 className="mr-1 size-3" />Connected</>
                          ) : (
                            <><XCircle className="mr-1 size-3" />Failed</>
                          )}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
                <Switch
                  checked={gw.enabled}
                  onCheckedChange={(checked) => updateGateway(gw.key, { enabled: checked })}
                />
              </div>
            </CardHeader>

            <CardContent className="space-y-3">
              {/* Mode Toggle */}
              <div className="flex items-center justify-between">
                <Label className="text-xs text-muted-foreground">Mode</Label>
                <Select
                  value={gw.mode}
                  onValueChange={(v) => updateGateway(gw.key, { mode: v as 'sandbox' | 'live' })}
                >
                  <SelectTrigger className="w-[120px] h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sandbox">Sandbox</SelectItem>
                    <SelectItem value="live">Live</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Expand/Collapse Config */}
              <Button
                variant="ghost"
                size="sm"
                className="w-full text-xs"
                onClick={() => setExpandedGateway(isExpanded ? null : gw.key)}
              >
                <Settings2 className="mr-1 size-3" />
                {isExpanded ? 'Hide Configuration' : 'Configure API Keys'}
              </Button>

              {isExpanded && (
                <div className="space-y-3 pt-2 border-t">
                  <div className="space-y-1.5">
                    <Label className="text-xs">
                      {gw.key === 'bkash' ? 'App Key' : gw.key === 'sslcommerz' ? 'Store ID' : gw.key === 'nagad' ? 'Merchant ID' : 'API Key / Client ID'}
                    </Label>
                    <Input
                      placeholder={gw.key === 'bkash' ? 'Enter App Key' : 'Enter API Key'}
                      value={gw.apiKey}
                      onChange={(e) => updateGateway(gw.key, { apiKey: e.target.value })}
                      className="h-8 text-xs"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">
                      {gw.key === 'bkash' ? 'App Secret' : gw.key === 'sslcommerz' ? 'Store Password' : 'Secret Key'}
                    </Label>
                    <div className="relative">
                      <Input
                        type={showSecrets[gw.key] ? 'text' : 'password'}
                        placeholder="Enter Secret Key"
                        value={gw.secretKey}
                        onChange={(e) => updateGateway(gw.key, { secretKey: e.target.value })}
                        className="h-8 text-xs pr-9"
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute right-0 top-0 size-8"
                        onClick={() =>
                          setShowSecrets((prev) => ({ ...prev, [gw.key]: !prev[gw.key] }))
                        }
                      >
                        {showSecrets[gw.key] ? <EyeOff className="size-3" /> : <Eye className="size-3" />}
                      </Button>
                    </div>
                  </div>

                  {/* Gateway-specific settings */}
                  {gw.key === 'bkash' && (
                    <div className="space-y-1.5">
                      <Label className="text-xs">Username</Label>
                      <Input
                        placeholder="bKash username"
                        value={gw.extraConfig.username || ''}
                        onChange={(e) =>
                          updateGateway(gw.key, {
                            extraConfig: { ...gw.extraConfig, username: e.target.value },
                          })
                        }
                        className="h-8 text-xs"
                      />
                    </div>
                  )}

                  <Separator />
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      className="flex-1 bg-emerald-600 hover:bg-emerald-700 h-8"
                      disabled={saving === gw.key}
                      onClick={() => saveGateway(gw)}
                    >
                      {saving === gw.key ? (
                        <Loader2 className="mr-1 size-3 animate-spin" />
                      ) : null}
                      Save
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8"
                      disabled={testing === gw.key || !gw.apiKey}
                      onClick={() => testConnection(gw)}
                    >
                      {testing === gw.key ? (
                        <Loader2 className="mr-1 size-3 animate-spin" />
                      ) : (
                        <TestTube className="mr-1 size-3" />
                      )}
                      Test
                    </Button>
                  </div>
                </div>
              )}

              {/* Last tested info */}
              {gw.lastTested && !isExpanded && (
                <p className="text-[10px] text-muted-foreground">
                  Last tested: {new Date(gw.lastTested).toLocaleString()}
                </p>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

export default GatewaysTab;
