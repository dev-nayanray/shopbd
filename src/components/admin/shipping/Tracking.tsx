'use client';

import {
  Search,
  Package,
  Truck,
  MapPin,
  CheckCircle2,
  Clock,
  XCircle,
  RotateCcw,
  Navigation,
  Calendar,
  Weight,
} from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { formatPriceShort, formatDateTime, formatDate } from '@/lib/utils-ecommerce';
import { SHIPMENT_STATUS_COLORS } from './types';

interface TrackingResult {
  trackingNumber: string;
  provider: string;
  status: string;
  weight: number | null;
  codAmount: number | null;
  deliveryFee: number | null;
  estimatedDelivery: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
  order: {
    orderNumber: string;
    status: string;
    totalAmount: number;
    paymentMethod: string;
  } | null;
  trackingUpdates: {
    id: string;
    status: string;
    location: string | null;
    description: string | null;
    trackedAt: string;
  }[];
}

const TIMELINE_STEPS = [
  { key: 'pending', label: 'Pickup', icon: Package, color: 'text-yellow-500' },
  { key: 'picked_up', label: 'Picked Up', icon: Package, color: 'text-amber-500' },
  { key: 'in_transit', label: 'In Transit', icon: Truck, color: 'text-blue-500' },
  { key: 'out_for_delivery', label: 'Out for Delivery', icon: MapPin, color: 'text-purple-500' },
  { key: 'delivered', label: 'Delivered', icon: CheckCircle2, color: 'text-emerald-500' },
];

function getStepIndex(status: string): number {
  const idx = TIMELINE_STEPS.findIndex((s) => s.key === status);
  return idx >= 0 ? idx : -1;
}

function getStatusIcon(status: string) {
  switch (status) {
    case 'delivered':
      return <CheckCircle2 className="size-5 text-emerald-500" />;
    case 'in_transit':
      return <Truck className="size-5 text-blue-500" />;
    case 'out_for_delivery':
      return <MapPin className="size-5 text-purple-500" />;
    case 'picked_up':
      return <Package className="size-5 text-amber-500" />;
    case 'failed':
      return <XCircle className="size-5 text-red-500" />;
    case 'returned':
      return <RotateCcw className="size-5 text-orange-500" />;
    default:
      return <Clock className="size-5 text-gray-500" />;
  }
}

export function Tracking() {
  const [trackingNumber, setTrackingNumber] = useState('');
  const [result, setResult] = useState<TrackingResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([
    'PAT-1718000000-A1B2',
    'SF-1718100000-C3D4',
    'REDX-1718200000-E5F6',
  ]);

  async function handleTrack(num?: string) {
    const searchNum = num || trackingNumber.trim();
    if (!searchNum) {
      toast.error('Please enter a tracking number');
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch(`/api/shipping/track/${encodeURIComponent(searchNum)}`);
      if (res.ok) {
        const json = await res.json();
        setResult(json.data || json);
        // Add to recent searches
        setRecentSearches((prev) => {
          const next = [searchNum, ...prev.filter((s) => s !== searchNum)].slice(0, 5);
          return next;
        });
      } else {
        toast.error('Shipment not found');
      }
    } catch {
      toast.error('Failed to track shipment');
    } finally {
      setLoading(false);
    }
  }

  const currentStepIdx = result ? getStepIndex(result.status) : -1;
  const isFailedOrReturned = result?.status === 'failed' || result?.status === 'returned';

  return (
    <div className="space-y-6">
      {/* Search Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Navigation className="size-5 text-emerald-600" />
            Track Shipment
          </CardTitle>
          <CardDescription>Enter a tracking number to get real-time delivery status</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
              <Input
                placeholder="Enter tracking number..."
                value={trackingNumber}
                onChange={(e) => setTrackingNumber(e.target.value)}
                className="pl-9"
                onKeyDown={(e) => e.key === 'Enter' && handleTrack()}
              />
            </div>
            <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => handleTrack()} disabled={loading}>
              {loading ? 'Tracking...' : 'Track'}
            </Button>
          </div>

          {/* Recent Searches */}
          {!result && !loading && recentSearches.length > 0 && (
            <div className="mt-4">
              <p className="text-xs font-medium text-muted-foreground mb-2">Recent Searches</p>
              <div className="flex flex-wrap gap-2">
                {recentSearches.map((num) => (
                  <Button
                    key={num}
                    variant="outline"
                    size="sm"
                    className="text-xs font-mono"
                    onClick={() => { setTrackingNumber(num); handleTrack(num); }}
                  >
                    {num}
                  </Button>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Loading */}
      {loading && (
        <Card>
          <CardContent className="p-6 space-y-4">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-full" />
            <div className="flex gap-4 mt-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-20 w-full" />
              ))}
            </div>
            <Skeleton className="h-32 w-full" />
          </CardContent>
        </Card>
      )}

      {/* Tracking Result */}
      {result && !loading && (
        <>
          {/* Status Header */}
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3">
                    {getStatusIcon(result.status)}
                    <div>
                      <h3 className="text-lg font-semibold">{result.trackingNumber}</h3>
                      <p className="text-sm text-muted-foreground capitalize">
                        via {result.provider} • Order #{result.order?.orderNumber || 'N/A'}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <Badge
                    variant="secondary"
                    className={`text-sm capitalize px-3 py-1 ${
                      SHIPMENT_STATUS_COLORS[result.status as keyof typeof SHIPMENT_STATUS_COLORS] || ''
                    }`}
                  >
                    {result.status?.replace(/_/g, ' ')}
                  </Badge>
                  {result.estimatedDelivery && (
                    <div className="flex items-center gap-1.5 text-sm">
                      <Calendar className="size-4 text-muted-foreground" />
                      <span>ETA: {formatDate(result.estimatedDelivery)}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Summary row */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
                <div className="text-center p-3 rounded-lg bg-muted/50">
                  <Weight className="size-4 mx-auto mb-1 text-muted-foreground" />
                  <p className="text-xs text-muted-foreground">Weight</p>
                  <p className="text-sm font-medium">{result.weight ? `${result.weight}kg` : 'N/A'}</p>
                </div>
                <div className="text-center p-3 rounded-lg bg-muted/50">
                  <Package className="size-4 mx-auto mb-1 text-muted-foreground" />
                  <p className="text-xs text-muted-foreground">COD Amount</p>
                  <p className="text-sm font-medium">{result.codAmount ? formatPriceShort(result.codAmount) : 'N/A'}</p>
                </div>
                <div className="text-center p-3 rounded-lg bg-muted/50">
                  <Truck className="size-4 mx-auto mb-1 text-muted-foreground" />
                  <p className="text-xs text-muted-foreground">Delivery Fee</p>
                  <p className="text-sm font-medium">{result.deliveryFee ? formatPriceShort(result.deliveryFee) : 'N/A'}</p>
                </div>
                <div className="text-center p-3 rounded-lg bg-muted/50">
                  <CheckCircle2 className="size-4 mx-auto mb-1 text-muted-foreground" />
                  <p className="text-xs text-muted-foreground">Delivered</p>
                  <p className="text-sm font-medium">{result.deliveredAt ? formatDate(result.deliveredAt) : 'Pending'}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Progress Timeline Visualization */}
          {!isFailedOrReturned && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Delivery Progress</CardTitle>
              </CardHeader>
              <CardContent className="p-6 pt-0">
                <div className="flex items-center justify-between relative">
                  {/* Background line */}
                  <div className="absolute top-5 left-0 right-0 h-1 bg-muted rounded-full" />
                  {/* Progress line */}
                  {currentStepIdx >= 0 && (
                    <div
                      className="absolute top-5 left-0 h-1 bg-emerald-500 rounded-full transition-all duration-500"
                      style={{ width: `${(currentStepIdx / (TIMELINE_STEPS.length - 1)) * 100}%` }}
                    />
                  )}
                  {TIMELINE_STEPS.map((step, idx) => {
                    const isActive = idx <= currentStepIdx;
                    const isCurrent = idx === currentStepIdx;
                    return (
                      <div key={step.key} className="relative z-10 flex flex-col items-center">
                        <div
                          className={`flex size-10 items-center justify-center rounded-full border-2 transition-colors ${
                            isActive
                              ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30'
                              : 'border-muted bg-background'
                          } ${isCurrent ? 'ring-2 ring-emerald-500/30' : ''}`}
                        >
                          <step.icon className={`size-5 ${isActive ? step.color : 'text-muted-foreground'}`} />
                        </div>
                        <p
                          className={`text-xs mt-2 text-center font-medium ${
                            isActive ? 'text-foreground' : 'text-muted-foreground'
                          }`}
                        >
                          {step.label}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Failed/Returned Notice */}
          {isFailedOrReturned && (
            <Card className="border-red-200 dark:border-red-900/50">
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <XCircle className="size-6 text-red-500" />
                  <div>
                    <p className="font-semibold text-red-700 dark:text-red-400 capitalize">
                      Shipment {result.status}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      This shipment could not be delivered. Please contact the courier for more details.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Detailed Tracking Updates */}
          {result.trackingUpdates && result.trackingUpdates.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Tracking Updates</CardTitle>
                <CardDescription>Detailed shipment movement history</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-0 max-h-80 overflow-y-auto">
                  {result.trackingUpdates.map((update, idx) => (
                    <div key={update.id || idx} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <div className="flex size-8 items-center justify-center rounded-full bg-muted">
                          {getStatusIcon(update.status)}
                        </div>
                        {idx < result.trackingUpdates.length - 1 && (
                          <div className="w-px flex-1 bg-border my-1" />
                        )}
                      </div>
                      <div className="pb-4 flex-1">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium capitalize">
                            {update.status?.replace(/_/g, ' ')}
                          </p>
                          <span className="text-xs text-muted-foreground">
                            {formatDateTime(update.trackedAt)}
                          </span>
                        </div>
                        {update.description && (
                          <p className="text-xs text-muted-foreground mt-0.5">{update.description}</p>
                        )}
                        {update.location && (
                          <div className="flex items-center gap-1 mt-1">
                            <MapPin className="size-3 text-muted-foreground" />
                            <span className="text-xs text-muted-foreground">{update.location}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}

      {/* Empty State */}
      {!result && !loading && (
        <Card>
          <CardContent className="py-16 text-center">
            <div className="flex size-16 items-center justify-center rounded-full bg-emerald-50 dark:bg-emerald-950/30 mx-auto mb-4">
              <Navigation className="size-8 text-emerald-600" />
            </div>
            <h3 className="text-lg font-semibold mb-1">Track Your Shipment</h3>
            <p className="text-muted-foreground text-sm max-w-sm mx-auto">
              Enter a tracking number above to see real-time delivery status, timeline, and estimated delivery date.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default Tracking;
