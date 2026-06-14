'use client';

import { Store, CreditCard, Mail, Shield, Palette, Settings } from 'lucide-react';
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

const sections = [
  { id: 'general', title: 'General', desc: 'Store name, tagline, logo, contact, timezone, currency', icon: Store, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-950/30' },
  { id: 'email', title: 'Email', desc: 'SMTP config, email templates, test email', icon: Mail, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-950/30' },
  { id: 'payment', title: 'Payment', desc: 'Stripe, PayPal, bKash, Nagad, SSLCommerz gateways', icon: CreditCard, color: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-950/30' },
  { id: 'security', title: 'Security', desc: '2FA, session timeout, password policy, IP whitelist', icon: Shield, color: 'text-red-600', bg: 'bg-red-50 dark:bg-red-950/30' },
  { id: 'branding', title: 'Branding', desc: 'Primary color, font, logo, favicon, custom CSS', icon: Palette, color: 'text-purple-600', bg: 'bg-purple-50 dark:bg-purple-950/30' },
];

export function SettingsOverview({ onNavigate }: { onNavigate: (tab: string) => void }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-2">
        <div className="size-10 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 flex items-center justify-center">
          <Settings className="size-5 text-emerald-600" />
        </div>
        <div>
          <h2 className="text-lg font-semibold">Settings Overview</h2>
          <p className="text-sm text-muted-foreground">Quick access to all configuration sections</p>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {sections.map((s) => (
          <Card
            key={s.id}
            className="cursor-pointer hover:shadow-md transition-shadow border hover:border-emerald-200 dark:hover:border-emerald-800"
            onClick={() => onNavigate(s.id)}
          >
            <CardContent className="p-5">
              <div className="flex items-start gap-3">
                <div className={`size-10 rounded-lg flex items-center justify-center shrink-0 ${s.bg}`}>
                  <s.icon className={`size-5 ${s.color}`} />
                </div>
                <div>
                  <CardTitle className="text-base">{s.title}</CardTitle>
                  <CardDescription className="text-xs mt-1">{s.desc}</CardDescription>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default SettingsOverview;
