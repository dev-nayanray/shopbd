'use client';

import { Shield, Save, Plus, X } from 'lucide-react';
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';

export function SecuritySettings() {
  const [saving, setSaving] = useState(false);
  const [tfa, setTfa] = useState(true);
  const [sessionTimeout, setSessionTimeout] = useState('30');
  const [minLength, setMinLength] = useState('8');
  const [requireUpper, setRequireUpper] = useState(true);
  const [requireNumber, setRequireNumber] = useState(true);
  const [requireSpecial, setRequireSpecial] = useState(false);
  const [ipWhitelist, setIpWhitelist] = useState<string[]>(['192.168.1.0/24', '10.0.0.0/8']);
  const [newIp, setNewIp] = useState('');

  const addIp = () => {
    if (newIp && !ipWhitelist.includes(newIp)) {
      setIpWhitelist((prev) => [...prev, newIp]);
      setNewIp('');
    }
  };
  const removeIp = (ip: string) => setIpWhitelist((prev) => prev.filter((i) => i !== ip));

  const handleSave = async () => { setSaving(true); await new Promise((r) => setTimeout(r, 800)); setSaving(false); };

  return (
    <div className="space-y-6">
      {/* 2FA & Session */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2"><Shield className="size-4 text-red-600" /> Authentication</CardTitle>
          <CardDescription>Two-factor auth and session management</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div>
              <p className="text-sm font-medium">Enforce 2FA for Admins</p>
              <p className="text-xs text-muted-foreground">Require all admin users to set up 2FA</p>
            </div>
            <Switch checked={tfa} onCheckedChange={setTfa} />
          </div>
          <div className="space-y-2">
            <Label>Session Timeout (minutes)</Label>
            <Select value={sessionTimeout} onValueChange={setSessionTimeout}>
              <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="15">15 min</SelectItem>
                <SelectItem value="30">30 min</SelectItem>
                <SelectItem value="60">1 hour</SelectItem>
                <SelectItem value="120">2 hours</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Password Policy */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Password Policy</CardTitle>
          <CardDescription>Set password requirements for all users</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Minimum Length</Label>
            <Input type="number" value={minLength} onChange={(e) => setMinLength(e.target.value)} className="w-24" min={6} max={32} />
          </div>
          <div className="space-y-3">
            {[
              { label: 'Require uppercase letters', checked: requireUpper, set: setRequireUpper },
              { label: 'Require numbers', checked: requireNumber, set: setRequireNumber },
              { label: 'Require special characters', checked: requireSpecial, set: setRequireSpecial },
            ].map((r) => (
              <div key={r.label} className="flex items-center justify-between rounded-lg border p-3">
                <span className="text-sm">{r.label}</span>
                <Switch checked={r.checked} onCheckedChange={r.set} />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* IP Whitelist */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">IP Whitelist</CardTitle>
          <CardDescription>Restrict admin access to specific IPs</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {ipWhitelist.map((ip) => (
            <div key={ip} className="flex items-center justify-between rounded-lg border p-3">
              <code className="text-sm font-mono">{ip}</code>
              <Button variant="ghost" size="icon" className="size-7 text-red-500" onClick={() => removeIp(ip)}>
                <X className="size-3" />
              </Button>
            </div>
          ))}
          <div className="flex gap-2">
            <Input placeholder="e.g. 172.16.0.0/16" value={newIp} onChange={(e) => setNewIp(e.target.value)} className="flex-1" />
            <Button variant="outline" size="sm" onClick={addIp}><Plus className="size-4 mr-1" /> Add</Button>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={saving} className="bg-emerald-600 hover:bg-emerald-700 text-white">
          <Save className="size-4 mr-2" />{saving ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>
    </div>
  );
}

export default SecuritySettings;
