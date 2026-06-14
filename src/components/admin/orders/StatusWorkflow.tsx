'use client';

import {
  Clock,
  Package,
  CheckCircle2,
  Truck,
  ArrowRight,
  XCircle,
  RotateCcw,
} from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { FULFILLMENT_STATUSES } from './types';

const STEP_ICONS: Record<string, React.ElementType> = {
  pending: Clock,
  processing: Package,
  confirmed: CheckCircle2,
  shipped: Truck,
  delivered: CheckCircle2,
};

const STEP_COLORS: Record<string, string> = {
  pending: 'bg-yellow-500',
  processing: 'bg-blue-500',
  confirmed: 'bg-indigo-500',
  shipped: 'bg-purple-500',
  delivered: 'bg-emerald-500',
};

interface StatusWorkflowProps {
  currentStatus: string;
  orderId: string;
  onUpdateStatus: (orderId: string, status: string, comment?: string) => Promise<void>;
}

export function StatusWorkflow({ currentStatus, orderId, onUpdateStatus }: StatusWorkflowProps) {
  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean;
    nextStatus: string;
    nextLabel: string;
  }>({ open: false, nextStatus: '', nextLabel: '' });
  const [note, setNote] = useState('');
  const [updating, setUpdating] = useState(false);

  const currentIndex = FULFILLMENT_STATUSES.indexOf(currentStatus);
  const isTerminal = ['cancelled', 'refunded'].includes(currentStatus);

  if (isTerminal) {
    return (
      <div className="flex items-center gap-2 p-4 rounded-lg bg-muted">
        {currentStatus === 'cancelled' ? (
          <XCircle className="size-5 text-red-500" />
        ) : (
          <RotateCcw className="size-5 text-orange-500" />
        )}
        <span className="font-medium capitalize">{currentStatus}</span>
        <span className="text-sm text-muted-foreground">— This order cannot progress further</span>
      </div>
    );
  }

  const handleAdvance = () => {
    const nextStatus = FULFILLMENT_STATUSES[currentIndex + 1];
    if (!nextStatus) return;
    setConfirmDialog({
      open: true,
      nextStatus,
      nextLabel: nextStatus.charAt(0).toUpperCase() + nextStatus.slice(1),
    });
  };

  const handleConfirm = async () => {
    setUpdating(true);
    try {
      await onUpdateStatus(orderId, confirmDialog.nextStatus, note || undefined);
      toast.success(`Order status updated to ${confirmDialog.nextLabel}`);
      setConfirmDialog({ open: false, nextStatus: '', nextLabel: '' });
      setNote('');
    } catch {
      toast.error('Failed to update order status');
    } finally {
      setUpdating(false);
    }
  };

  const canAdvance = currentIndex < FULFILLMENT_STATUSES.length - 1;

  return (
    <div>
      {/* Status Progress Bar */}
      <div className="relative">
        <div className="flex items-center justify-between">
          {FULFILLMENT_STATUSES.map((status, idx) => {
            const Icon = STEP_ICONS[status] || Clock;
            const isCompleted = idx <= currentIndex;
            const isCurrent = idx === currentIndex;

            return (
              <React.Fragment key={status}>
                <div className="flex flex-col items-center gap-1.5 z-10">
                  <div
                    className={`flex size-10 items-center justify-center rounded-full border-2 transition-all ${
                      isCompleted
                        ? `${STEP_COLORS[status]} border-transparent text-white`
                        : 'border-muted bg-background text-muted-foreground'
                    } ${isCurrent ? 'ring-2 ring-offset-2 ring-emerald-500/30' : ''}`}
                  >
                    <Icon className="size-4.5" />
                  </div>
                  <span
                    className={`text-xs font-medium ${
                      isCompleted ? 'text-foreground' : 'text-muted-foreground'
                    }`}
                  >
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </span>
                </div>
                {idx < FULFILLMENT_STATUSES.length - 1 && (
                  <div className="flex-1 mx-1 relative">
                    <div
                      className={`h-0.5 rounded-full ${
                        idx < currentIndex ? 'bg-emerald-500' : 'bg-muted'
                      }`}
                    />
                    {idx < currentIndex && (
                      <ArrowRight className="absolute -top-1.5 left-1/2 -translate-x-1/2 size-3.5 text-emerald-500" />
                    )}
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Advance Button */}
      {canAdvance && (
        <div className="mt-4 flex justify-center">
          <Button
            onClick={handleAdvance}
            size="sm"
            className="bg-emerald-600 hover:bg-emerald-700 text-white gap-1.5"
          >
            <ArrowRight className="size-3.5" />
            Advance to {FULFILLMENT_STATUSES[currentIndex + 1]?.charAt(0).toUpperCase() + FULFILLMENT_STATUSES[currentIndex + 1]?.slice(1)}
          </Button>
        </div>
      )}

      {/* Current Status Badge */}
      <div className="mt-3 flex justify-center">
        <Badge
          variant="secondary"
          className={`text-xs capitalize ${STEP_COLORS[currentStatus]} text-white border-0`}
        >
          Current: {currentStatus}
        </Badge>
      </div>

      {/* Confirmation Dialog */}
      <Dialog open={confirmDialog.open} onOpenChange={(open) => setConfirmDialog((prev) => ({ ...prev, open }))}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Update Order Status</DialogTitle>
            <DialogDescription>
              Are you sure you want to change the order status to{' '}
              <span className="font-semibold capitalize">{confirmDialog.nextLabel}</span>?
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="status-note" className="text-sm">Add a note (optional)</Label>
              <Textarea
                id="status-note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g., Package handed to courier, tracking number added..."
                rows={3}
                className="text-sm"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setConfirmDialog({ open: false, nextStatus: '', nextLabel: '' })}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleConfirm}
              disabled={updating}
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              {updating ? 'Updating...' : 'Confirm'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
