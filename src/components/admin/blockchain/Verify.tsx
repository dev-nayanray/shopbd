'use client';

import { ShieldCheck, RefreshCw, Fingerprint, CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { VerificationResult } from './types';

export function Verify() {
  const [verifyType, setVerifyType] = useState<'certificate' | 'chain'>('certificate');
  const [verifyId, setVerifyId] = useState('');
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [verifying, setVerifying] = useState(false);

  const handleVerify = async () => {
    if (!verifyId) { toast.error('Please enter an ID'); return; }
    setVerifying(true);
    setResult(null);
    try {
      const res = await fetch('/api/blockchain/verify', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: verifyType, id: verifyId }),
      });
      const data = await res.json();
      setResult(data);
    } catch {
      toast.error('Verification failed');
      setResult({ error: 'Failed to verify' });
    } finally { setVerifying(false); }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2"><Fingerprint className="size-5" />Integrity Verification</CardTitle>
          <CardDescription>Verify certificate authenticity and supply chain integrity</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-3">
            <Select value={verifyType} onValueChange={v => setVerifyType(v as 'certificate' | 'chain')}>
              <SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="certificate">Certificate</SelectItem><SelectItem value="chain">Supply Chain</SelectItem></SelectContent>
            </Select>
            <Input placeholder={verifyType === 'certificate' ? 'Certificate ID' : 'Product ID'} value={verifyId} onChange={e => setVerifyId(e.target.value)} className="flex-1" />
            <Button onClick={handleVerify} disabled={verifying}>
              {verifying ? <RefreshCw className="mr-1 size-4 animate-spin" /> : <ShieldCheck className="mr-1 size-4" />}
              Verify
            </Button>
          </div>

          {result && (
            <div className="mt-4">
              {result.error ? (
                <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20">
                  <div className="flex items-center gap-2 text-destructive"><XCircle className="size-5" /><span className="font-semibold">Error</span></div>
                  <p className="text-sm text-destructive/80 mt-1">{result.error}</p>
                </div>
              ) : result.valid ? (
                <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                  <div className="flex items-center gap-2 text-emerald-600"><CheckCircle2 className="size-5" /><span className="font-semibold">Verification Passed</span></div>
                  {result.hashMatch !== undefined && <p className="text-sm text-emerald-700 dark:text-emerald-400 mt-1">Hash match: {result.hashMatch ? '✓ Valid' : '✗ Invalid'}</p>}
                  {result.totalSteps !== undefined && <p className="text-sm text-emerald-700 dark:text-emerald-400 mt-1">Total steps: {result.totalSteps}</p>}
                </div>
              ) : (
                <div className="p-4 rounded-lg bg-amber-500/10 border border-amber-500/20">
                  <div className="flex items-center gap-2 text-amber-600"><AlertTriangle className="size-5" /><span className="font-semibold">Verification Failed</span></div>
                  {result.details && (
                    <div className="mt-2 space-y-1">
                      {result.details.map((d, i) => (
                        <div key={i} className="flex items-center gap-2 text-sm">
                          {d.hashValid && d.chainLinkValid ? <CheckCircle2 className="size-3 text-emerald-600" /> : <XCircle className="size-3 text-red-600" />}
                          <span className="capitalize">{d.step.replace('_', ' ')}: </span>
                          <span className={d.hashValid && d.chainLinkValid ? 'text-emerald-600' : 'text-red-600'}>{d.hashValid && d.chainLinkValid ? 'Valid' : 'Invalid'}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
