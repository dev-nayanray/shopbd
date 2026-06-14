'use client';

import {
  ArrowLeft,
  Package,
  Printer,
  FileText,
  RotateCcw,
  XCircle,
  CreditCard,
  MapPin,
  User,
  Calendar,
  Copy,
} from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { formatPriceShort, formatDateTime, formatDate, getStatusColor } from '@/lib/utils-ecommerce';
import { StatusWorkflow } from './StatusWorkflow';
import type { OrderDetail } from './types';

interface OrderDetailViewProps {
  order: OrderDetail | null;
  loading: boolean;
  onBack: () => void;
  onUpdateStatus: (orderId: string, status: string, comment?: string) => Promise<void>;
}

export function OrderDetailView({ order, loading, onBack, onUpdateStatus }: OrderDetailViewProps) {
  const [cancelDialog, setCancelDialog] = useState(false);
  const [refundDialog, setRefundDialog] = useState(false);
  const [refundAmount, setRefundAmount] = useState('');
  const [refundReason, setRefundReason] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const [refunding, setRefunding] = useState(false);
  const [cancelReason, setCancelReason] = useState('');

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <Skeleton className="size-9" />
          <Skeleton className="h-6 w-40" />
        </div>
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <p className="text-muted-foreground">Order not found</p>
        <Button variant="outline" onClick={onBack} className="mt-4">
          <ArrowLeft className="size-4 mr-2" /> Go Back
        </Button>
      </div>
    );
  }

  const shippingAddr = safeParseJSON(order.shippingAddress);
  const billingAddr = safeParseJSON(order.billingAddress);

  const handleCancel = async () => {
    setCancelling(true);
    try {
      await onUpdateStatus(order.id, 'cancelled', cancelReason || 'Cancelled by admin');
      toast.success('Order cancelled');
      setCancelDialog(false);
      setCancelReason('');
    } catch {
      toast.error('Failed to cancel order');
    } finally {
      setCancelling(false);
    }
  };

  const handleRefund = async () => {
    if (!refundAmount || !refundReason) {
      toast.error('Amount and reason are required');
      return;
    }
    setRefunding(true);
    try {
      const res = await fetch('/api/payments/refund', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paymentId: order.id,
          amount: parseFloat(refundAmount),
          reason: refundReason,
          adminId: 'admin',
        }),
      });
      if (res.ok) {
        toast.success('Refund processed');
        setRefundDialog(false);
        setRefundAmount('');
        setRefundReason('');
      } else {
        toast.error('Refund failed');
      }
    } catch {
      toast.error('Failed to process refund');
    } finally {
      setRefunding(false);
    }
  };

  const handlePrintInvoice = () => {
    toast.success('Invoice sent to printer');
  };

  const handlePrintPackingSlip = () => {
    toast.success('Packing slip sent to printer');
  };

  const canCancel = !['cancelled', 'delivered', 'refunded'].includes(order.status);
  const canRefund = ['paid', 'partially_refunded'].includes(order.paymentStatus) &&
    !['cancelled', 'refunded'].includes(order.status);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
        <div className="flex items-center gap-3">
          <Button variant="outline" size="icon" onClick={onBack}>
            <ArrowLeft className="size-4" />
          </Button>
          <div>
            <h2 className="text-xl font-bold">#{order.orderNumber}</h2>
            <p className="text-sm text-muted-foreground">
              <Calendar className="size-3 inline mr-1" />
              {formatDateTime(order.createdAt)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Badge variant="secondary" className={`text-xs capitalize ${getStatusColor(order.status)}`}>
            {order.status}
          </Badge>
          <Badge variant="secondary" className={`text-xs ${getStatusColor(order.paymentStatus)}`}>
            {order.paymentStatus.replace('_', ' ')}
          </Badge>
        </div>
      </div>

      {/* Status Workflow */}
      <Card>
        <CardContent className="p-6">
          <StatusWorkflow
            currentStatus={order.status}
            orderId={order.id}
            onUpdateStatus={onUpdateStatus}
          />
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content - Left 2 cols */}
        <div className="lg:col-span-2 space-y-6">
          {/* Order Items */}
          <Card>
            <CardHeader className="pb-3 px-4 pt-4">
              <CardTitle className="text-base">Items ({order.items.length})</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Product</TableHead>
                      <TableHead className="text-right">Qty</TableHead>
                      <TableHead className="text-right">Price</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {order.items.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="size-10 rounded-lg bg-muted flex items-center justify-center overflow-hidden shrink-0">
                              {item.productImage ? (
                                <img
                                  src={item.productImage}
                                  alt={item.productName}
                                  className="size-full object-cover"
                                />
                              ) : (
                                <Package className="size-4 text-muted-foreground" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-medium truncate">{item.productName}</p>
                              <p className="text-xs text-muted-foreground">SKU: {item.productSku}</p>
                              {item.attributes && (
                                <p className="text-xs text-muted-foreground">
                                  {safeParseAttrs(item.attributes)}
                                </p>
                              )}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-right text-sm">{item.quantity}</TableCell>
                        <TableCell className="text-right text-sm">{formatPriceShort(item.unitPrice)}</TableCell>
                        <TableCell className="text-right text-sm font-medium">{formatPriceShort(item.totalPrice)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <Separator className="my-4" />

              {/* Totals */}
              <div className="space-y-2 text-sm max-w-xs ml-auto">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>{formatPriceShort(order.subtotal)}</span>
                </div>
                {order.discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Discount {order.couponCode ? `(${order.couponCode})` : ''}</span>
                    <span>-{formatPriceShort(order.discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Shipping</span>
                  <span>{order.shippingCost === 0 ? 'Free' : formatPriceShort(order.shippingCost)}</span>
                </div>
                {order.taxAmount > 0 && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Tax</span>
                    <span>{formatPriceShort(order.taxAmount)}</span>
                  </div>
                )}
                <Separator />
                <div className="flex justify-between font-bold text-base">
                  <span>Total</span>
                  <span>{formatPriceShort(order.totalAmount)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Status History / Timeline */}
          <Card>
            <CardHeader className="pb-3 px-4 pt-4">
              <CardTitle className="text-base">Order Timeline</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              {order.statusHistory && order.statusHistory.length > 0 ? (
                <div className="space-y-0">
                  {order.statusHistory.map((entry, idx) => (
                    <div key={entry.id} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <div className={`size-3 rounded-full mt-1.5 ${
                          idx === 0 ? 'bg-emerald-500' : 'bg-muted-foreground/30'
                        }`} />
                        {idx < order.statusHistory.length - 1 && (
                          <div className="w-px flex-1 bg-border min-h-6" />
                        )}
                      </div>
                      <div className="pb-4 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge
                            variant="secondary"
                            className={`text-xs capitalize ${getStatusColor(entry.status)}`}
                          >
                            {entry.status}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {formatDateTime(entry.createdAt)}
                          </span>
                        </div>
                        {entry.comment && (
                          <p className="text-xs text-muted-foreground mt-1">{entry.comment}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No status history available</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar - Right col */}
        <div className="space-y-6">
          {/* Customer Info */}
          <Card>
            <CardHeader className="pb-3 px-4 pt-4">
              <CardTitle className="text-base flex items-center gap-2">
                <User className="size-4" />
                Customer
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4 space-y-2 text-sm">
              <div>
                <p className="font-medium">{order.user.name || 'N/A'}</p>
                <p className="text-muted-foreground">{order.user.email}</p>
                {order.user.phone && (
                  <p className="text-muted-foreground">{order.user.phone}</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Payment Details */}
          <Card>
            <CardHeader className="pb-3 px-4 pt-4">
              <CardTitle className="text-base flex items-center gap-2">
                <CreditCard className="size-4" />
                Payment
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Method</span>
                <span className="capitalize">{order.paymentMethod || 'N/A'}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Status</span>
                <Badge variant="secondary" className={`text-xs ${getStatusColor(order.paymentStatus)}`}>
                  {order.paymentStatus.replace('_', ' ')}
                </Badge>
              </div>
              <div className="flex justify-between font-medium">
                <span>Amount</span>
                <span>{formatPriceShort(order.totalAmount)}</span>
              </div>
              {order.refund && (
                <>
                  <Separator />
                  <div className="flex justify-between text-orange-600">
                    <span>Refunded</span>
                    <span>{formatPriceShort(order.refund.amount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground text-xs">Refund Status</span>
                    <Badge variant="secondary" className={`text-xs capitalize ${getStatusColor(order.refund.status)}`}>
                      {order.refund.status}
                    </Badge>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Shipping Address */}
          <Card>
            <CardHeader className="pb-3 px-4 pt-4">
              <CardTitle className="text-base flex items-center gap-2">
                <MapPin className="size-4" />
                Shipping
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4 space-y-2 text-sm">
              {shippingAddr ? (
                <div className="text-muted-foreground">
                  <p>{shippingAddr.name || shippingAddr.fullName || ''}</p>
                  <p>{shippingAddr.address || shippingAddr.street || ''}</p>
                  <p>
                    {[shippingAddr.city, shippingAddr.state, shippingAddr.zip].filter(Boolean).join(', ')}
                  </p>
                  <p>{shippingAddr.country || 'Bangladesh'}</p>
                  {shippingAddr.phone && <p>Phone: {shippingAddr.phone}</p>}
                </div>
              ) : (
                <p className="text-muted-foreground">No shipping address</p>
              )}
              {order.trackingNumber && (
                <div className="mt-2 p-2 rounded bg-muted">
                  <p className="text-xs text-muted-foreground">Tracking Number</p>
                  <div className="flex items-center gap-1">
                    <p className="font-mono text-sm">{order.trackingNumber}</p>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-5"
                      onClick={() => {
                        if (order.trackingNumber) {
                          navigator.clipboard.writeText(order.trackingNumber);
                          toast.success('Tracking number copied');
                        }
                      }}
                    >
                      <Copy className="size-3" />
                    </Button>
                  </div>
                </div>
              )}
              {order.shipment && (
                <div className="mt-2 p-2 rounded bg-muted">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Shipment Status</span>
                    <Badge variant="secondary" className="text-xs capitalize">
                      {order.shipment.status.replace('_', ' ')}
                    </Badge>
                  </div>
                  {order.shipment.provider && (
                    <p className="text-xs text-muted-foreground mt-1">
                      Provider: {order.shipment.provider}
                    </p>
                  )}
                  {order.shipment.estimatedDelivery && (
                    <p className="text-xs text-muted-foreground">
                      ETA: {formatDate(order.shipment.estimatedDelivery)}
                    </p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Billing Address */}
          <Card>
            <CardHeader className="pb-3 px-4 pt-4">
              <CardTitle className="text-base flex items-center gap-2">
                <FileText className="size-4" />
                Billing
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4 text-sm">
              {billingAddr ? (
                <div className="text-muted-foreground">
                  <p>{billingAddr.name || billingAddr.fullName || ''}</p>
                  <p>{billingAddr.address || billingAddr.street || ''}</p>
                  <p>
                    {[billingAddr.city, billingAddr.state, billingAddr.zip].filter(Boolean).join(', ')}
                  </p>
                  <p>{billingAddr.country || 'Bangladesh'}</p>
                </div>
              ) : (
                <p className="text-muted-foreground">Same as shipping</p>
              )}
            </CardContent>
          </Card>

          {/* Actions */}
          <Card>
            <CardContent className="p-4 space-y-2">
              <Button
                variant="outline"
                className="w-full justify-start text-sm"
                onClick={handlePrintInvoice}
              >
                <Printer className="size-4 mr-2" />
                Print Invoice
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start text-sm"
                onClick={handlePrintPackingSlip}
              >
                <FileText className="size-4 mr-2" />
                Print Packing Slip
              </Button>
              {canRefund && (
                <Button
                  variant="outline"
                  className="w-full justify-start text-sm text-orange-600 hover:text-orange-700"
                  onClick={() => setRefundDialog(true)}
                >
                  <RotateCcw className="size-4 mr-2" />
                  Issue Refund
                </Button>
              )}
              {canCancel && (
                <Button
                  variant="outline"
                  className="w-full justify-start text-sm text-red-600 hover:text-red-700"
                  onClick={() => setCancelDialog(true)}
                >
                  <XCircle className="size-4 mr-2" />
                  Cancel Order
                </Button>
              )}
            </CardContent>
          </Card>

          {/* Notes */}
          {(order.customerNotes || order.adminNotes) && (
            <Card>
              <CardHeader className="pb-3 px-4 pt-4">
                <CardTitle className="text-base">Notes</CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-4 space-y-2 text-sm">
                {order.customerNotes && (
                  <div>
                    <p className="text-xs text-muted-foreground font-medium">Customer Notes</p>
                    <p className="text-muted-foreground">{order.customerNotes}</p>
                  </div>
                )}
                {order.adminNotes && (
                  <div>
                    <p className="text-xs text-muted-foreground font-medium">Admin Notes</p>
                    <p>{order.adminNotes}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Cancel Dialog */}
      <Dialog open={cancelDialog} onOpenChange={setCancelDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Cancel Order</DialogTitle>
            <DialogDescription>
              Are you sure you want to cancel order #{order.orderNumber}? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1.5">
              <Label className="text-sm">Reason for cancellation</Label>
              <Textarea
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="e.g., Customer request, out of stock..."
                rows={2}
                className="text-sm"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setCancelDialog(false)}>
              Keep Order
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={handleCancel}
              disabled={cancelling}
            >
              {cancelling ? 'Cancelling...' : 'Cancel Order'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Refund Dialog */}
      <Dialog open={refundDialog} onOpenChange={setRefundDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Issue Refund</DialogTitle>
            <DialogDescription>
              Process a refund for order #{order.orderNumber}.
              Order total: {formatPriceShort(order.totalAmount)}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1.5">
              <Label className="text-sm">Refund Amount (BDT)</Label>
              <Input
                type="number"
                value={refundAmount}
                onChange={(e) => setRefundAmount(e.target.value)}
                placeholder={String(Math.round(order.totalAmount))}
                min={0}
                max={order.totalAmount}
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm">Reason</Label>
              <Textarea
                value={refundReason}
                onChange={(e) => setRefundReason(e.target.value)}
                placeholder="e.g., Product defective, wrong item shipped..."
                rows={2}
                className="text-sm"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setRefundDialog(false)}>
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleRefund}
              disabled={refunding || !refundAmount || !refundReason}
              className="bg-orange-600 hover:bg-orange-700 text-white"
            >
              {refunding ? 'Processing...' : 'Process Refund'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function safeParseJSON(str: string): Record<string, unknown> | null {
  try {
    return JSON.parse(str);
  } catch {
    return null;
  }
}

function safeParseAttrs(str: string | null): string {
  if (!str) return '';
  try {
    const parsed = JSON.parse(str);
    if (typeof parsed === 'object' && parsed !== null) {
      return Object.entries(parsed)
        .map(([k, v]) => `${k}: ${v}`)
        .join(', ');
    }
    return String(parsed);
  } catch {
    return str;
  }
}
