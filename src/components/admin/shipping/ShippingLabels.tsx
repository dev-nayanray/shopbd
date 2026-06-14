'use client';

import {
  Printer,
  FileText,
  Package,
  CheckSquare,
  Square,
  Download,
  Eye,
  LayoutGrid,
  List,
  RefreshCw,
} from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { formatPriceShort, formatDate } from '@/lib/utils-ecommerce';
import type { ShippingLabel } from './types';

const MOCK_LABELS: ShippingLabel[] = [
  {
    orderNumber: 'ORD-2024-001',
    trackingNumber: 'PAT-1718000000-A1B2',
    provider: 'pathao',
    status: 'in_transit',
    sender: { name: 'ShopBD Warehouse', address: 'Gulshan-2, Dhaka 1212', phone: '+880 1700-000000' },
    receiver: { name: 'Rahim Ahmed', address: '123 Mirpur Road', city: 'Dhaka', state: 'Dhaka', zipCode: '1216', phone: '+880 1811-111111' },
    items: [
      { name: 'Wireless Headphones', quantity: 1, weight: 0.3 },
      { name: 'Phone Case', quantity: 2, weight: 0.1 },
    ],
    totalWeight: 0.5,
    codAmount: 2450,
    deliveryFee: 60,
    totalAmount: 2510,
    paymentMethod: 'cod',
    paymentStatus: 'pending',
    createdAt: '2024-06-10T10:00:00Z',
    shippedAt: '2024-06-10T14:00:00Z',
    estimatedDelivery: '2024-06-12T18:00:00Z',
  },
  {
    orderNumber: 'ORD-2024-002',
    trackingNumber: 'SF-1718100000-C3D4',
    provider: 'steadfast',
    status: 'delivered',
    sender: { name: 'ShopBD Warehouse', address: 'Gulshan-2, Dhaka 1212', phone: '+880 1700-000000' },
    receiver: { name: 'Fatima Begum', address: '456 CDA Avenue', city: 'Chittagong', state: 'Chittagong', zipCode: '4000', phone: '+880 1822-222222' },
    items: [
      { name: 'Silk Saree', quantity: 1, weight: 0.8 },
    ],
    totalWeight: 0.8,
    codAmount: null,
    deliveryFee: 120,
    totalAmount: 3500,
    paymentMethod: 'sslcommerz',
    paymentStatus: 'paid',
    createdAt: '2024-06-09T08:00:00Z',
    shippedAt: '2024-06-09T12:00:00Z',
    estimatedDelivery: '2024-06-11T18:00:00Z',
  },
  {
    orderNumber: 'ORD-2024-003',
    trackingNumber: 'REDX-1718200000-E5F6',
    provider: 'redx',
    status: 'pending',
    sender: { name: 'ShopBD Warehouse', address: 'Gulshan-2, Dhaka 1212', phone: '+880 1700-000000' },
    receiver: { name: 'Kamal Hossain', address: '789 Station Road', city: 'Sylhet', state: 'Sylhet', zipCode: '3100', phone: '+880 1833-333333' },
    items: [
      { name: 'Bluetooth Speaker', quantity: 1, weight: 0.6 },
      { name: 'USB Cable', quantity: 3, weight: 0.05 },
    ],
    totalWeight: 0.75,
    codAmount: 1800,
    deliveryFee: 120,
    totalAmount: 1920,
    paymentMethod: 'cod',
    paymentStatus: 'pending',
    createdAt: '2024-06-12T09:00:00Z',
    shippedAt: null,
    estimatedDelivery: null,
  },
];

function LabelPreview({ label, template }: { label: ShippingLabel; template: string }) {
  const isThermal = template === 'thermal';
  return (
    <div className={`border-2 border-dashed border-muted-foreground/30 rounded-lg p-4 ${isThermal ? 'max-w-64 mx-auto' : ''}`}>
      <div className="flex items-center justify-between mb-3">
        <div className="font-bold text-lg">ShopBD</div>
        <Badge variant="outline" className="text-xs">{label.provider.toUpperCase()}</Badge>
      </div>
      <Separator className="mb-3" />
      <div className="grid grid-cols-2 gap-3 text-xs">
        <div>
          <p className="font-semibold text-muted-foreground mb-1">FROM</p>
          <p className="font-medium">{label.sender.name}</p>
          <p>{label.sender.address}</p>
          <p>{label.sender.phone}</p>
        </div>
        <div>
          <p className="font-semibold text-muted-foreground mb-1">TO</p>
          <p className="font-medium">{label.receiver.name}</p>
          <p>{label.receiver.address}</p>
          <p>{label.receiver.city}, {label.receiver.state} {label.receiver.zipCode}</p>
          <p>{label.receiver.phone}</p>
        </div>
      </div>
      <Separator className="my-3" />
      <div className="text-center">
        <p className="text-xs text-muted-foreground mb-1">Tracking Number</p>
        <p className="font-mono font-bold text-lg tracking-widest">{label.trackingNumber}</p>
      </div>
      <Separator className="my-3" />
      <div className="flex justify-between text-xs">
        <span>Order: {label.orderNumber}</span>
        <span>Weight: {label.totalWeight}kg</span>
      </div>
      <div className="flex justify-between text-xs mt-1">
        <span>Items: {label.items.length}</span>
        {label.codAmount && <span className="font-semibold text-emerald-600">COD: {formatPriceShort(label.codAmount)}</span>}
      </div>
    </div>
  );
}

export function ShippingLabels() {
  const [labels, setLabels] = useState<ShippingLabel[]>(MOCK_LABELS);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [template, setTemplate] = useState<'a4' | 'thermal'>('a4');
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewLabel, setPreviewLabel] = useState<ShippingLabel | null>(null);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [generating, setGenerating] = useState(false);

  function toggleSelect(orderNumber: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(orderNumber)) next.delete(orderNumber);
      else next.add(orderNumber);
      return next;
    });
  }

  function toggleSelectAll() {
    if (selectedIds.size === labels.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(labels.map((l) => l.orderNumber)));
    }
  }

  function handlePrint(label: ShippingLabel) {
    toast.success(`Printing label for ${label.trackingNumber}`);
  }

  function handleBulkPrint() {
    if (selectedIds.size === 0) {
      toast.error('Select labels to print');
      return;
    }
    setGenerating(true);
    setTimeout(() => {
      toast.success(`Generated ${selectedIds.size} label(s) for ${template.toUpperCase()} printing`);
      setGenerating(false);
      setBulkOpen(false);
      setSelectedIds(new Set());
    }, 1500);
  }

  function handlePreview(label: ShippingLabel) {
    setPreviewLabel(label);
    setPreviewOpen(true);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-lg font-semibold">Shipping Labels</h3>
          <p className="text-sm text-muted-foreground">Generate and print shipping labels for shipments</p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={template} onValueChange={(v) => setTemplate(v as 'a4' | 'thermal')}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="a4">A4 Template</SelectItem>
              <SelectItem value="thermal">Thermal</SelectItem>
            </SelectContent>
          </Select>
          <Button
            className="bg-emerald-600 hover:bg-emerald-700"
            size="sm"
            onClick={() => setBulkOpen(true)}
            disabled={selectedIds.size === 0}
          >
            <Printer className="size-4 mr-1" />
            Bulk Print ({selectedIds.size})
          </Button>
        </div>
      </div>

      {/* Label Templates Info */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Card className={template === 'a4' ? 'ring-1 ring-emerald-500/30' : ''}>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/30">
                <FileText className="size-5 text-emerald-600" />
              </div>
              <div>
                <p className="font-medium">A4 Template</p>
                <p className="text-xs text-muted-foreground">4 labels per A4 sheet, standard format</p>
              </div>
              <Button
                variant={template === 'a4' ? 'default' : 'outline'}
                size="sm"
                className="ml-auto"
                onClick={() => setTemplate('a4')}
              >
                {template === 'a4' ? 'Selected' : 'Select'}
              </Button>
            </div>
          </CardContent>
        </Card>
        <Card className={template === 'thermal' ? 'ring-1 ring-emerald-500/30' : ''}>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-amber-50 dark:bg-amber-950/30">
                <LayoutGrid className="size-5 text-amber-600" />
              </div>
              <div>
                <p className="font-medium">Thermal Printer</p>
                <p className="text-xs text-muted-foreground">100x150mm thermal label format</p>
              </div>
              <Button
                variant={template === 'thermal' ? 'default' : 'outline'}
                size="sm"
                className="ml-auto"
                onClick={() => setTemplate('thermal')}
              >
                {template === 'thermal' ? 'Selected' : 'Select'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Labels List */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="p-3 text-left w-10">
                    <input
                      type="checkbox"
                      checked={selectedIds.size === labels.length && labels.length > 0}
                      onChange={toggleSelectAll}
                      className="rounded"
                    />
                  </th>
                  <th className="p-3 text-left text-xs font-medium text-muted-foreground">Tracking #</th>
                  <th className="p-3 text-left text-xs font-medium text-muted-foreground">Order</th>
                  <th className="p-3 text-left text-xs font-medium text-muted-foreground">Recipient</th>
                  <th className="p-3 text-left text-xs font-medium text-muted-foreground">Destination</th>
                  <th className="p-3 text-left text-xs font-medium text-muted-foreground">Courier</th>
                  <th className="p-3 text-left text-xs font-medium text-muted-foreground">Status</th>
                  <th className="p-3 text-left text-xs font-medium text-muted-foreground w-[100px]" />
                </tr>
              </thead>
              <tbody>
                {labels.map((label) => (
                  <tr key={label.orderNumber} className="border-b hover:bg-muted/50 transition-colors">
                    <td className="p-3">
                      <input
                        type="checkbox"
                        checked={selectedIds.has(label.orderNumber)}
                        onChange={() => toggleSelect(label.orderNumber)}
                        className="rounded"
                      />
                    </td>
                    <td className="p-3 font-mono text-sm">{label.trackingNumber}</td>
                    <td className="p-3 text-sm font-medium">#{label.orderNumber}</td>
                    <td className="p-3 text-sm">{label.receiver.name}</td>
                    <td className="p-3 text-sm">{label.receiver.city}, {label.receiver.state}</td>
                    <td className="p-3 text-sm capitalize">{label.provider}</td>
                    <td className="p-3">
                      <Badge variant="secondary" className="text-xs capitalize">
                        {label.status?.replace(/_/g, ' ')}
                      </Badge>
                    </td>
                    <td className="p-3">
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" className="size-8" onClick={() => handlePreview(label)}>
                          <Eye className="size-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="size-8" onClick={() => handlePrint(label)}>
                          <Printer className="size-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Preview Dialog */}
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Label Preview</DialogTitle>
            <DialogDescription>{template === 'a4' ? 'A4 Template' : 'Thermal Template'}</DialogDescription>
          </DialogHeader>
          {previewLabel && <LabelPreview label={previewLabel} template={template} />}
          <DialogFooter>
            <Button variant="outline" onClick={() => setPreviewOpen(false)}>Close</Button>
            <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => { handlePrint(previewLabel!); setPreviewOpen(false); }}>
              <Printer className="size-4 mr-1" /> Print
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Bulk Print Dialog */}
      <Dialog open={bulkOpen} onOpenChange={setBulkOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Bulk Label Generation</DialogTitle>
            <DialogDescription>Generate {selectedIds.size} label(s) for printing</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="p-3 rounded-lg bg-muted/50 text-sm">
              <p><strong>Labels:</strong> {selectedIds.size}</p>
              <p><strong>Template:</strong> {template === 'a4' ? 'A4 (4 per sheet)' : 'Thermal (100x150mm)'}</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBulkOpen(false)}>Cancel</Button>
            <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleBulkPrint} disabled={generating}>
              {generating ? (
                <><RefreshCw className="size-4 mr-1 animate-spin" /> Generating...</>
              ) : (
                <><Download className="size-4 mr-1" /> Generate & Download</>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default ShippingLabels;
