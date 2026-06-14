'use client';

import { CreditCard, Wallet, Building, Banknote, ToggleLeft } from 'lucide-react';
import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import type { PaymentMethod } from './types';

const TYPE_ICONS: Record<string, React.ElementType> = { card: CreditCard, bank: Building, wallet: Wallet, cash: Banknote };

const DEMO_PAYMENTS: PaymentMethod[] = [
  { id: 'pm1', name: 'Visa / Mastercard', region: 'North America', type: 'card', enabled: true, fee: '2.9% + 30¢', currency: 'USD' },
  { id: 'pm2', name: 'PayPal', region: 'North America', type: 'wallet', enabled: true, fee: '3.4% + 30¢', currency: 'USD' },
  { id: 'pm3', name: 'SEPA Direct Debit', region: 'Europe', type: 'bank', enabled: true, fee: '0.8%', currency: 'EUR' },
  { id: 'pm4', name: 'iDEAL', region: 'Europe', type: 'bank', enabled: false, fee: '€0.25', currency: 'EUR' },
  { id: 'pm5', name: 'Alipay', region: 'Asia Pacific', type: 'wallet', enabled: true, fee: '2.5%', currency: 'CNY' },
  { id: 'pm6', name: 'WeChat Pay', region: 'Asia Pacific', type: 'wallet', enabled: false, fee: '2.5%', currency: 'CNY' },
  { id: 'pm7', name: 'Cash on Delivery', region: 'Middle East', type: 'cash', enabled: true, fee: '5%', currency: 'AED' },
  { id: 'pm8', name: 'Mercado Pago', region: 'Latin America', type: 'wallet', enabled: false, fee: '3.5%', currency: 'BRL' },
];

export function Payments() {
  const [payments, setPayments] = useState<PaymentMethod[]>(DEMO_PAYMENTS);
  const [filterRegion, setFilterRegion] = useState('all');

  const regions = [...new Set(payments.map((p) => p.region))];
  const filtered = filterRegion === 'all' ? payments : payments.filter((p) => p.region === filterRegion);

  function togglePayment(id: string) {
    setPayments((prev) => prev.map((p) => p.id === id ? { ...p, enabled: !p.enabled } : p));
  }

  const enabledCount = payments.filter((p) => p.enabled).length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="text-sm text-muted-foreground">
          <span className="font-bold text-foreground">{enabledCount}</span> of {payments.length} payment methods enabled
        </div>
        <div className="flex gap-2">
          {regions.map((r) => (
            <Button key={r} size="sm" variant={filterRegion === r ? 'default' : 'outline'} onClick={() => setFilterRegion(filterRegion === r ? 'all' : r)} className="text-xs">
              {r}
            </Button>
          ))}
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow><TableHead>Method</TableHead><TableHead>Region</TableHead><TableHead className="hidden md:table-cell">Type</TableHead>
                <TableHead className="hidden md:table-cell">Fee</TableHead><TableHead className="hidden lg:table-cell">Currency</TableHead><TableHead>Enabled</TableHead></TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((pm) => {
                const Icon = TYPE_ICONS[pm.type] || CreditCard;
                return (
                  <TableRow key={pm.id}>
                    <TableCell className="font-medium flex items-center gap-2"><Icon className="size-4 text-muted-foreground" />{pm.name}</TableCell>
                    <TableCell>{pm.region}</TableCell>
                    <TableCell className="hidden md:table-cell"><Badge variant="outline" className="capitalize text-xs">{pm.type}</Badge></TableCell>
                    <TableCell className="hidden md:table-cell">{pm.fee}</TableCell>
                    <TableCell className="hidden lg:table-cell">{pm.currency}</TableCell>
                    <TableCell><Switch checked={pm.enabled} onCheckedChange={() => togglePayment(pm.id)} /></TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

export default Payments;
