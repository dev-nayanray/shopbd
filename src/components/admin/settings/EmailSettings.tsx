'use client';

import { Mail, Save, Send } from 'lucide-react';
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';

const templates = [
  { id: 'order-confirm', name: 'Order Confirmation', enabled: true },
  { id: 'order-shipped', name: 'Order Shipped', enabled: true },
  { id: 'order-delivered', name: 'Order Delivered', enabled: true },
  { id: 'welcome', name: 'Welcome Email', enabled: true },
  { id: 'password-reset', name: 'Password Reset', enabled: true },
  { id: 'newsletter', name: 'Newsletter', enabled: false },
];

export function EmailSettings() {
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [smtp, setSmtp] = useState({ host: 'smtp.gmail.com', port: '587', user: '', pass: '' });
  const [emailTemplates, setEmailTemplates] = useState(templates);

  const handleSave = async () => { setSaving(true); await new Promise((r) => setTimeout(r, 800)); setSaving(false); };
  const handleTest = async () => { setTesting(true); await new Promise((r) => setTimeout(r, 1500)); setTesting(false); };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2"><Mail className="size-4 text-blue-600" /> SMTP Configuration</CardTitle>
          <CardDescription>Configure your email server</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2"><Label>SMTP Host</Label><Input value={smtp.host} onChange={(e) => setSmtp((s) => ({ ...s, host: e.target.value }))} /></div>
            <div className="space-y-2"><Label>SMTP Port</Label><Input value={smtp.port} onChange={(e) => setSmtp((s) => ({ ...s, port: e.target.value }))} /></div>
            <div className="space-y-2"><Label>Username</Label><Input value={smtp.user} onChange={(e) => setSmtp((s) => ({ ...s, user: e.target.value }))} placeholder="you@gmail.com" /></div>
            <div className="space-y-2"><Label>Password</Label><Input type="password" value={smtp.pass} onChange={(e) => setSmtp((s) => ({ ...s, pass: e.target.value }))} placeholder="••••••••" /></div>
          </div>
          <div className="flex items-center gap-3">
            <Button onClick={handleTest} variant="outline" disabled={testing} size="sm">
              <Send className="size-4 mr-1" />{testing ? 'Sending...' : 'Send Test Email'}
            </Button>
            <Button onClick={handleSave} disabled={saving} className="bg-emerald-600 hover:bg-emerald-700 text-white" size="sm">
              <Save className="size-4 mr-1" />{saving ? 'Saving...' : 'Save'}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Email Templates</CardTitle>
          <CardDescription>Enable or disable email notifications</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {emailTemplates.map((t) => (
            <div key={t.id} className="flex items-center justify-between rounded-lg border p-3">
              <div>
                <p className="text-sm font-medium">{t.name}</p>
                <p className="text-xs text-muted-foreground">{t.id}@shopbd.com</p>
              </div>
              <Switch checked={t.enabled} onCheckedChange={(v) => setEmailTemplates((ts) => ts.map((x) => x.id === t.id ? { ...x, enabled: v } : x))} />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export default EmailSettings;
