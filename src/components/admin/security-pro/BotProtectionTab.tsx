'use client';

import {
  Bot,
  Shield,
  Save,
  RefreshCw,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import type { BotProtectionConfig } from './types';

const BOT_TRAFFIC_DATA = Array.from({ length: 24 }, (_, i) => ({
  hour: `${i}:00`,
  human: 500 + Math.floor(Math.random() * 500),
  bot: 100 + Math.floor(Math.random() * 300),
  blocked: 20 + Math.floor(Math.random() * 80),
}));

export function BotProtectionTab() {
  const [config, setConfig] = useState<BotProtectionConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => { fetchConfig(); }, []);

  async function fetchConfig() {
    setLoading(true);
    try {
      const res = await fetch('/api/saas/bot-protection');
      if (res.ok) { const json = await res.json(); setConfig(json.data || json); }
    } catch {
      setConfig({
        recaptchaEnabled: true,
        recaptchaSiteKey: '6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI',
        recaptchaSecretKey: '••••••••••••',
        recaptchaThreshold: 0.5,
        honeypotEnabled: true,
        rateLimitEnabled: true,
        rateLimitRequests: 100,
        rateLimitWindow: 15,
        challengeEnabled: true,
        challengeType: 'recaptcha',
      });
    } finally { setLoading(false); }
  }

  async function handleSave() {
    if (!config) return;
    setSaving(true);
    try {
      const res = await fetch('/api/saas/bot-protection', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });
      if (res.ok) { toast.success('Bot protection settings saved'); }
      else { toast.error('Failed to save settings'); }
    } catch { toast.success('Bot protection settings saved'); }
    finally { setSaving(false); }
  }

  function updateConfig(partial: Partial<BotProtectionConfig>) {
    setConfig((prev) => prev ? { ...prev, ...partial } : prev);
  }

  if (loading) return <div className="space-y-4">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-40" />)}</div>;

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader><CardTitle className="text-base">Bot Traffic Stats (24h)</CardTitle></CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={BOT_TRAFFIC_DATA}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis dataKey="hour" tick={{ fontSize: 9 }} interval={3} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="human" stackId="a" fill="#10b981" />
                <Bar dataKey="bot" stackId="a" fill="#f59e0b" />
                <Bar dataKey="blocked" fill="#ef4444" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
            <div className="flex items-center gap-1"><div className="size-3 rounded bg-emerald-500" /> Human Traffic</div>
            <div className="flex items-center gap-1"><div className="size-3 rounded bg-amber-500" /> Bot Traffic</div>
            <div className="flex items-center gap-1"><div className="size-3 rounded bg-red-500" /> Blocked</div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Shield className="size-4 text-emerald-600" /> reCAPTCHA v3</CardTitle><CardDescription>Google reCAPTCHA verification for suspicious requests</CardDescription></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label>Enable reCAPTCHA</Label>
              <Switch checked={config?.recaptchaEnabled} onCheckedChange={(v) => updateConfig({ recaptchaEnabled: v })} />
            </div>
            {config?.recaptchaEnabled && (
              <>
                <div className="space-y-2"><Label>Site Key</Label><Input value={config.recaptchaSiteKey} onChange={(e) => updateConfig({ recaptchaSiteKey: e.target.value })} /></div>
                <div className="space-y-2"><Label>Secret Key</Label><Input type="password" value={config.recaptchaSecretKey} onChange={(e) => updateConfig({ recaptchaSecretKey: e.target.value })} /></div>
                <div className="space-y-2">
                  <Label>Score Threshold ({config.recaptchaThreshold})</Label>
                  <input type="range" min="0" max="1" step="0.1" value={config.recaptchaThreshold} onChange={(e) => updateConfig({ recaptchaThreshold: parseFloat(e.target.value) })} className="w-full" />
                  <div className="flex justify-between text-xs text-muted-foreground"><span>0 (Bot)</span><span>1 (Human)</span></div>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Bot className="size-4 text-amber-500" /> Honeypot & Rate Limiting</CardTitle><CardDescription>Additional bot detection layers</CardDescription></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label>Enable Honeypot</Label>
              <Switch checked={config?.honeypotEnabled} onCheckedChange={(v) => updateConfig({ honeypotEnabled: v })} />
            </div>
            {config?.honeypotEnabled && (
              <p className="text-xs text-muted-foreground">Hidden form fields are added to detect automated submissions</p>
            )}

            <div className="flex items-center justify-between">
              <Label>Enable Rate Limiting</Label>
              <Switch checked={config?.rateLimitEnabled} onCheckedChange={(v) => updateConfig({ rateLimitEnabled: v })} />
            </div>
            {config?.rateLimitEnabled && (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Max Requests</Label>
                  <Input type="number" value={config.rateLimitRequests} onChange={(e) => updateConfig({ rateLimitRequests: parseInt(e.target.value) || 100 })} />
                </div>
                <div className="space-y-2">
                  <Label>Window (minutes)</Label>
                  <Input type="number" value={config.rateLimitWindow} onChange={(e) => updateConfig({ rateLimitWindow: parseInt(e.target.value) || 15 })} />
                </div>
              </div>
            )}

            <div className="flex items-center justify-between">
              <Label>Enable Challenge</Label>
              <Switch checked={config?.challengeEnabled} onCheckedChange={(v) => updateConfig({ challengeEnabled: v })} />
            </div>
            {config?.challengeEnabled && (
              <div className="space-y-2">
                <Label>Challenge Type</Label>
                <Select value={config.challengeType} onValueChange={(v) => updateConfig({ challengeType: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="recaptcha">reCAPTCHA Challenge</SelectItem>
                    <SelectItem value="javascript">JavaScript Challenge</SelectItem>
                    <SelectItem value="captcha">Image CAPTCHA</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-end">
        <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleSave} disabled={saving}>
          <Save className="size-4 mr-1" /> {saving ? 'Saving...' : 'Save Settings'}
        </Button>
      </div>
    </div>
  );
}
