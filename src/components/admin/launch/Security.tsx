'use client';

import { ShieldCheck, Lock, AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

interface VulnItem {
  id: string; name: string; severity: 'critical' | 'high' | 'medium' | 'low'; status: 'fixed' | 'open';
}

const sevColor = {
  critical: 'bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-400',
  high: 'bg-orange-50 dark:bg-orange-950/30 text-orange-700 dark:text-orange-400',
  medium: 'bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400',
  low: 'bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-400',
};

const vulnerabilities: VulnItem[] = [
  { id: '1', name: 'SQL injection in search API', severity: 'critical', status: 'fixed' },
  { id: '2', name: 'XSS in product reviews', severity: 'high', status: 'fixed' },
  { id: '3', name: 'CSRF token missing on checkout', severity: 'high', status: 'fixed' },
  { id: '4', name: 'Weak password policy', severity: 'medium', status: 'open' },
  { id: '5', name: 'Missing rate limiting on auth', severity: 'high', status: 'fixed' },
  { id: '6', name: 'Outdated TLS config', severity: 'medium', status: 'open' },
  { id: '7', name: 'Open redirect in callback URLs', severity: 'low', status: 'fixed' },
  { id: '8', name: 'Verbose error messages in prod', severity: 'low', status: 'open' },
];

const sslChecks = [
  { name: 'TLS 1.3 Support', passed: true },
  { name: 'Certificate Valid (>90 days)', passed: true },
  { name: 'HSTS Enabled', passed: true },
  { name: 'OCSP Stapling', passed: false },
  { name: 'CAA Record', passed: true },
];

const penTestStatus = {
  lastTest: '2024-06-20',
  nextScheduled: '2024-07-18',
  findingsTotal: 12,
  findingsFixed: 9,
  findingsOpen: 3,
  provider: 'CyberSec BD',
  score: 82,
};

export function Security() {
  const vulnFixed = vulnerabilities.filter((v) => v.status === 'fixed').length;
  const criticalOpen = vulnerabilities.filter((v) => v.severity === 'critical' && v.status === 'open').length;
  const sslPassed = sslChecks.filter((s) => s.passed).length;

  return (
    <div className="space-y-6">
      {/* Vulnerability Scan Summary */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2"><ShieldCheck className="size-4 text-emerald-600" /> Vulnerability Scan</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
            <div className="text-center p-3 rounded-lg bg-muted/30">
              <p className="text-2xl font-bold">{vulnerabilities.length}</p>
              <p className="text-xs text-muted-foreground">Total</p>
            </div>
            <div className="text-center p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/30">
              <p className="text-2xl font-bold text-emerald-600">{vulnFixed}</p>
              <p className="text-xs text-muted-foreground">Fixed</p>
            </div>
            <div className="text-center p-3 rounded-lg bg-red-50 dark:bg-red-950/30">
              <p className="text-2xl font-bold text-red-600">{criticalOpen}</p>
              <p className="text-xs text-muted-foreground">Critical Open</p>
            </div>
            <div className="text-center p-3 rounded-lg bg-muted/30">
              <p className="text-2xl font-bold">{vulnerabilities.length - vulnFixed}</p>
              <p className="text-xs text-muted-foreground">Open</p>
            </div>
          </div>
          <div className="space-y-2">
            {vulnerabilities.map((v) => (
              <div key={v.id} className="flex items-center gap-2 text-sm">
                {v.status === 'fixed' ? <CheckCircle2 className="size-4 text-emerald-500" /> : <XCircle className="size-4 text-red-500" />}
                <span className={v.status === 'fixed' ? 'line-through text-muted-foreground' : 'font-medium'}>{v.name}</span>
                <Badge variant="secondary" className={`ml-auto text-xs ${sevColor[v.severity]}`}>{v.severity}</Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* SSL Check */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2"><Lock className="size-4 text-blue-600" /> SSL / TLS Check</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-3 flex items-center justify-between text-sm">
            <span className="text-muted-foreground">{sslPassed}/{sslChecks.length} checks passed</span>
            <Progress value={(sslPassed / sslChecks.length) * 100} className="w-24 h-2" />
          </div>
          <div className="space-y-2">
            {sslChecks.map((s) => (
              <div key={s.name} className="flex items-center gap-2 text-sm">
                {s.passed ? <CheckCircle2 className="size-4 text-emerald-500" /> : <AlertTriangle className="size-4 text-amber-500" />}
                <span className={s.passed ? '' : 'font-medium'}>{s.name}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Penetration Test */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2"><ShieldCheck className="size-4 text-purple-600" /> Penetration Test</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div><p className="text-xs text-muted-foreground">Provider</p><p className="text-sm font-medium">{penTestStatus.provider}</p></div>
            <div><p className="text-xs text-muted-foreground">Last Test</p><p className="text-sm font-medium">{penTestStatus.lastTest}</p></div>
            <div><p className="text-xs text-muted-foreground">Next Scheduled</p><p className="text-sm font-medium">{penTestStatus.nextScheduled}</p></div>
            <div><p className="text-xs text-muted-foreground">Findings</p><p className="text-sm font-medium">{penTestStatus.findingsTotal} total · {penTestStatus.findingsOpen} open</p></div>
            <div><p className="text-xs text-muted-foreground">Security Score</p><p className="text-sm font-bold text-emerald-600">{penTestStatus.score}/100</p></div>
          </div>
          <Progress value={penTestStatus.score} className="h-2 mt-3" />
        </CardContent>
      </Card>
    </div>
  );
}

export default Security;
