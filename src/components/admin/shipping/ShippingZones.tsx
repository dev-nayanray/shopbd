'use client';

import {
  Plus,
  MapPin,
  Edit,
  Trash2,
  Globe,
  Truck,
  DollarSign,
  Weight,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatPriceShort } from '@/lib/utils-ecommerce';
import { BD_DIVISIONS } from './types';
import type { ShippingZoneItem, ShippingMethodItem } from './types';

const MOCK_ZONES: ShippingZoneItem[] = [
  {
    id: 'zone-1',
    name: 'Inside Dhaka',
    regions: ['Dhaka'],
    isActive: true,
    createdAt: '2024-01-15T10:00:00Z',
    methods: [
      { id: 'm1', name: 'Standard Delivery', type: 'flat_rate', cost: 60, minOrderAmount: null, maxWeight: 5, estimatedDays: '1-2 days', isActive: true },
      { id: 'm2', name: 'Express Delivery', type: 'flat_rate', cost: 120, minOrderAmount: null, maxWeight: 5, estimatedDays: 'Same day', isActive: true },
      { id: 'm3', name: 'Free Shipping', type: 'free', cost: 0, minOrderAmount: 2000, maxWeight: 10, estimatedDays: '2-3 days', isActive: true },
    ],
  },
  {
    id: 'zone-2',
    name: 'Outside Dhaka - Major Cities',
    regions: ['Chittagong', 'Sylhet', 'Rajshahi'],
    isActive: true,
    createdAt: '2024-01-15T10:00:00Z',
    methods: [
      { id: 'm4', name: 'Standard Delivery', type: 'flat_rate', cost: 120, minOrderAmount: null, maxWeight: 5, estimatedDays: '3-5 days', isActive: true },
      { id: 'm5', name: 'Weight Based', type: 'weight_based', cost: 0, minOrderAmount: null, maxWeight: 20, estimatedDays: '3-5 days', isActive: false },
    ],
  },
  {
    id: 'zone-3',
    name: 'Outside Dhaka - Remote',
    regions: ['Khulna', 'Barisal', 'Rangpur', 'Mymensingh'],
    isActive: true,
    createdAt: '2024-02-01T10:00:00Z',
    methods: [
      { id: 'm6', name: 'Standard Delivery', type: 'flat_rate', cost: 150, minOrderAmount: null, maxWeight: 5, estimatedDays: '5-7 days', isActive: true },
    ],
  },
  {
    id: 'zone-4',
    name: 'All Bangladesh',
    regions: BD_DIVISIONS.slice(),
    isActive: false,
    createdAt: '2024-03-10T10:00:00Z',
    methods: [
      { id: 'm7', name: 'Price Based Shipping', type: 'price_based', cost: 0, minOrderAmount: 5000, maxWeight: null, estimatedDays: '3-5 days', isActive: false },
    ],
  },
];

function getMethodTypeBadge(type: string) {
  const configs: Record<string, { label: string; className: string }> = {
    flat_rate: { label: 'Flat Rate', className: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400' },
    free: { label: 'Free', className: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' },
    weight_based: { label: 'Weight', className: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400' },
    price_based: { label: 'Price', className: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400' },
  };
  const config = configs[type] || configs.flat_rate;
  return <Badge variant="secondary" className={`text-xs ${config.className}`}>{config.label}</Badge>;
}

export function ShippingZones() {
  const [zones, setZones] = useState<ShippingZoneItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingZone, setEditingZone] = useState<ShippingZoneItem | null>(null);

  // Form state
  const [formName, setFormName] = useState('');
  const [formRegions, setFormRegions] = useState<string[]>([]);
  const [formMethods, setFormMethods] = useState<ShippingMethodItem[]>([]);
  const [formActive, setFormActive] = useState(true);

  useEffect(() => {
    // Try API first, fallback to mock
    const timer = setTimeout(() => {
      setZones(MOCK_ZONES);
      setLoading(false);
    }, 400);
    return () => clearTimeout(timer);
  }, []);

  function openCreate() {
    setEditingZone(null);
    setFormName('');
    setFormRegions([]);
    setFormMethods([{ id: `m-${Date.now()}`, name: 'Standard Delivery', type: 'flat_rate', cost: 60, minOrderAmount: null, maxWeight: null, estimatedDays: '3-5 days', isActive: true }]);
    setFormActive(true);
    setDialogOpen(true);
  }

  function openEdit(zone: ShippingZoneItem) {
    setEditingZone(zone);
    setFormName(zone.name);
    setFormRegions([...zone.regions]);
    setFormMethods(zone.methods.map((m) => ({ ...m })));
    setFormActive(zone.isActive);
    setDialogOpen(true);
  }

  function handleSave() {
    if (!formName.trim()) {
      toast.error('Zone name is required');
      return;
    }
    if (formRegions.length === 0) {
      toast.error('Select at least one region');
      return;
    }

    if (editingZone) {
      setZones((prev) =>
        prev.map((z) =>
          z.id === editingZone.id
            ? { ...z, name: formName, regions: formRegions, methods: formMethods, isActive: formActive }
            : z
        )
      );
      toast.success('Zone updated');
    } else {
      const newZone: ShippingZoneItem = {
        id: `zone-${Date.now()}`,
        name: formName,
        regions: formRegions,
        methods: formMethods,
        isActive: formActive,
        createdAt: new Date().toISOString(),
      };
      setZones((prev) => [...prev, newZone]);
      toast.success('Zone created');
    }
    setDialogOpen(false);
  }

  function handleDelete(id: string) {
    setZones((prev) => prev.filter((z) => z.id !== id));
    toast.success('Zone deleted');
  }

  function toggleRegion(region: string) {
    setFormRegions((prev) =>
      prev.includes(region) ? prev.filter((r) => r !== region) : [...prev, region]
    );
  }

  function addMethod() {
    setFormMethods((prev) => [
      ...prev,
      { id: `m-${Date.now()}`, name: '', type: 'flat_rate', cost: 0, minOrderAmount: null, maxWeight: null, estimatedDays: '', isActive: true },
    ]);
  }

  function updateMethod(idx: number, field: keyof ShippingMethodItem, value: unknown) {
    setFormMethods((prev) =>
      prev.map((m, i) => (i === idx ? { ...m, [field]: value } : m))
    );
  }

  function removeMethod(idx: number) {
    setFormMethods((prev) => prev.filter((_, i) => i !== idx));
  }

  if (loading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <Card key={i}><CardContent className="p-6"><Skeleton className="h-32 w-full" /></CardContent></Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Shipping Zones</h3>
          <p className="text-sm text-muted-foreground">Define delivery zones and configure rates</p>
        </div>
        <Button className="bg-emerald-600 hover:bg-emerald-700" size="sm" onClick={openCreate}>
          <Plus className="size-4 mr-1" /> Add Zone
        </Button>
      </div>

      {/* Zone List */}
      <div className="space-y-4">
        {zones.map((zone) => (
          <Card key={zone.id} className={!zone.isActive ? 'opacity-70' : ''}>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/30">
                    <Globe className="size-5 text-emerald-600" />
                  </div>
                  <div>
                    <CardTitle className="text-base">{zone.name}</CardTitle>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {zone.regions.map((region) => (
                        <Badge key={region} variant="outline" className="text-xs">{region}</Badge>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={zone.isActive ? 'default' : 'secondary'} className="text-xs">
                    {zone.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                  <Button variant="ghost" size="icon" className="size-8" onClick={() => openEdit(zone)}>
                    <Edit className="size-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="size-8 text-red-500" onClick={() => handleDelete(zone.id)}>
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {zone.methods.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Method</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Cost</TableHead>
                      <TableHead>Min Order</TableHead>
                      <TableHead>Max Weight</TableHead>
                      <TableHead>Est. Days</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {zone.methods.map((method) => (
                      <TableRow key={method.id}>
                        <TableCell className="font-medium text-sm">{method.name}</TableCell>
                        <TableCell>{getMethodTypeBadge(method.type)}</TableCell>
                        <TableCell className="text-sm">
                          {method.type === 'free' ? 'Free' : formatPriceShort(method.cost)}
                        </TableCell>
                        <TableCell className="text-sm">
                          {method.minOrderAmount ? formatPriceShort(method.minOrderAmount) : '—'}
                        </TableCell>
                        <TableCell className="text-sm">
                          {method.maxWeight ? `${method.maxWeight}kg` : '—'}
                        </TableCell>
                        <TableCell className="text-sm">{method.estimatedDays || '—'}</TableCell>
                        <TableCell>
                          <Badge variant={method.isActive ? 'default' : 'secondary'} className="text-xs">
                            {method.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <p className="text-sm text-muted-foreground py-4 text-center">No shipping methods configured</p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Add/Edit Zone Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingZone ? 'Edit Zone' : 'Add Shipping Zone'}</DialogTitle>
            <DialogDescription>Configure zone name, regions, and shipping methods</DialogDescription>
          </DialogHeader>
          <div className="space-y-5">
            {/* Name */}
            <div className="space-y-2">
              <Label>Zone Name *</Label>
              <Input placeholder="e.g., Inside Dhaka" value={formName} onChange={(e) => setFormName(e.target.value)} />
            </div>

            {/* Regions */}
            <div className="space-y-2">
              <Label>Regions / Divisions *</Label>
              <div className="grid grid-cols-4 gap-2">
                {BD_DIVISIONS.map((div) => (
                  <label key={div} className="flex items-center gap-2 p-2 rounded-md border cursor-pointer hover:bg-muted/50">
                    <Checkbox
                      checked={formRegions.includes(div)}
                      onCheckedChange={() => toggleRegion(div)}
                    />
                    <span className="text-sm">{div}</span>
                  </label>
                ))}
              </div>
            </div>

            <Separator />

            {/* Methods */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium">Shipping Methods</Label>
                <Button variant="outline" size="sm" onClick={addMethod}>
                  <Plus className="size-3.5 mr-1" /> Add Method
                </Button>
              </div>
              {formMethods.map((method, idx) => (
                <div key={method.id} className="p-3 rounded-lg border space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Method {idx + 1}</span>
                    <Button variant="ghost" size="icon" className="size-7 text-red-500" onClick={() => removeMethod(idx)}>
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <Label className="text-xs text-muted-foreground">Name</Label>
                      <Input
                        placeholder="Standard Delivery"
                        value={method.name}
                        onChange={(e) => updateMethod(idx, 'name', e.target.value)}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs text-muted-foreground">Type</Label>
                      <Select value={method.type} onValueChange={(v) => updateMethod(idx, 'type', v)}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="flat_rate">Flat Rate</SelectItem>
                          <SelectItem value="free">Free Shipping</SelectItem>
                          <SelectItem value="weight_based">Weight Based</SelectItem>
                          <SelectItem value="price_based">Price Based</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs text-muted-foreground">Cost (৳)</Label>
                      <Input
                        type="number"
                        value={method.cost}
                        onChange={(e) => updateMethod(idx, 'cost', parseFloat(e.target.value) || 0)}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs text-muted-foreground">Est. Days</Label>
                      <Input
                        placeholder="3-5 days"
                        value={method.estimatedDays || ''}
                        onChange={(e) => updateMethod(idx, 'estimatedDays', e.target.value)}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs text-muted-foreground">Min Order (৳)</Label>
                      <Input
                        type="number"
                        placeholder="No minimum"
                        value={method.minOrderAmount || ''}
                        onChange={(e) => updateMethod(idx, 'minOrderAmount', e.target.value ? parseFloat(e.target.value) : null)}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs text-muted-foreground">Max Weight (kg)</Label>
                      <Input
                        type="number"
                        placeholder="No limit"
                        value={method.maxWeight || ''}
                        onChange={(e) => updateMethod(idx, 'maxWeight', e.target.value ? parseFloat(e.target.value) : null)}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Active toggle */}
            <div className="flex items-center gap-3">
              <Switch checked={formActive} onCheckedChange={setFormActive} />
              <Label>Zone is active</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleSave}>
              {editingZone ? 'Update Zone' : 'Create Zone'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default ShippingZones;
