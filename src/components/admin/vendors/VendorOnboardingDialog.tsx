'use client';

import { Building2, CreditCard, FileText, Percent, ChevronRight, ChevronLeft, Check } from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

interface VendorOnboardingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

const STEPS = [
  { id: 1, title: 'Business Info', icon: Building2 },
  { id: 2, title: 'Bank Details', icon: CreditCard },
  { id: 3, title: 'Documents', icon: FileText },
  { id: 4, title: 'Commission', icon: Percent },
];

export function VendorOnboardingDialog({ open, onOpenChange, onSuccess }: VendorOnboardingDialogProps) {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    // Business Info
    storeName: '',
    description: '',
    phone: '',
    address: '',
    website: '',
    facebook: '',
    instagram: '',
    // Bank Details
    bankName: '',
    bankAccount: '',
    bankBranch: '',
    routingNumber: '',
    // Documents
    nidNumber: '',
    tradeLicense: '',
    // Commission
    commissionRate: '10',
  });

  function updateForm(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function nextStep() {
    if (step === 1 && !form.storeName) {
      toast.error('Store name is required');
      return;
    }
    if (step < 4) setStep(step + 1);
  }

  function prevStep() {
    if (step > 1) setStep(step - 1);
  }

  async function handleSubmit() {
    setLoading(true);
    try {
      // In a real scenario, we'd need a userId. For admin onboarding, we use a placeholder.
      const res = await fetch('/api/vendors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: 'admin-created',
          ...form,
          commissionRate: parseFloat(form.commissionRate),
        }),
      });
      if (res.ok) {
        toast.success('Vendor application created successfully');
        onOpenChange(false);
        setStep(1);
        setForm({
          storeName: '', description: '', phone: '', address: '',
          website: '', facebook: '', instagram: '',
          bankName: '', bankAccount: '', bankBranch: '', routingNumber: '',
          nidNumber: '', tradeLicense: '', commissionRate: '10',
        });
        onSuccess();
      } else {
        const json = await res.json();
        toast.error(json.error || 'Failed to create vendor');
      }
    } catch {
      toast.error('Failed to create vendor application');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Vendor Onboarding</DialogTitle>
          <DialogDescription>Create a new vendor account with business details</DialogDescription>
        </DialogHeader>

        {/* Step Indicator */}
        <div className="flex items-center justify-between mb-6">
          {STEPS.map((s, idx) => {
            const Icon = s.icon;
            const isActive = step === s.id;
            const isDone = step > s.id;
            return (
              <React.Fragment key={s.id}>
                <div className="flex flex-col items-center gap-1">
                  <div
                    className={`flex size-10 items-center justify-center rounded-full border-2 transition-colors ${
                      isDone
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : isActive
                        ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600'
                        : 'border-muted bg-muted text-muted-foreground'
                    }`}
                  >
                    {isDone ? <Check className="size-4" /> : <Icon className="size-4" />}
                  </div>
                  <span className={`text-xs ${isActive ? 'font-medium text-emerald-600' : 'text-muted-foreground'}`}>
                    {s.title}
                  </span>
                </div>
                {idx < STEPS.length - 1 && (
                  <div className={`flex-1 h-0.5 mx-2 ${step > s.id ? 'bg-emerald-600' : 'bg-muted'}`} />
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Step Content */}
        {step === 1 && (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Store Name *</Label>
              <Input placeholder="Enter store name" value={form.storeName} onChange={(e) => updateForm('storeName', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea placeholder="Describe the store" value={form.description} onChange={(e) => updateForm('description', e.target.value)} rows={3} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Phone</Label>
                <Input placeholder="+880 1XXX-XXXXXX" value={form.phone} onChange={(e) => updateForm('phone', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Website</Label>
                <Input placeholder="https://example.com" value={form.website} onChange={(e) => updateForm('website', e.target.value)} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Address</Label>
              <Input placeholder="Full address" value={form.address} onChange={(e) => updateForm('address', e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Facebook</Label>
                <Input placeholder="Facebook page URL" value={form.facebook} onChange={(e) => updateForm('facebook', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Instagram</Label>
                <Input placeholder="Instagram handle" value={form.instagram} onChange={(e) => updateForm('instagram', e.target.value)} />
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Bank Name</Label>
              <Select value={form.bankName} onValueChange={(v) => updateForm('bankName', v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select bank" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sonali">Sonali Bank</SelectItem>
                  <SelectItem value="janata">Janata Bank</SelectItem>
                  <SelectItem value="agrani">Agrani Bank</SelectItem>
                  <SelectItem value="rupali">Rupali Bank</SelectItem>
                  <SelectItem value="pubali">Pubali Bank</SelectItem>
                  <SelectItem value="city-bank">City Bank</SelectItem>
                  <SelectItem value="eastern">Eastern Bank</SelectItem>
                  <SelectItem value="brac">BRAC Bank</SelectItem>
                  <SelectItem value="dutch-bangla">Dutch-Bangla Bank</SelectItem>
                  <SelectItem value="ebl">EBL</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Account Number</Label>
              <Input placeholder="Enter bank account number" value={form.bankAccount} onChange={(e) => updateForm('bankAccount', e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Branch</Label>
                <Input placeholder="Branch name" value={form.bankBranch} onChange={(e) => updateForm('bankBranch', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Routing Number</Label>
                <Input placeholder="Routing number" value={form.routingNumber} onChange={(e) => updateForm('routingNumber', e.target.value)} />
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>NID Number</Label>
              <Input placeholder="National ID number" value={form.nidNumber} onChange={(e) => updateForm('nidNumber', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Trade License Number</Label>
              <Input placeholder="Trade license number" value={form.tradeLicense} onChange={(e) => updateForm('tradeLicense', e.target.value)} />
            </div>
            <div className="rounded-lg border border-dashed border-muted-foreground/30 p-8 text-center">
              <FileText className="mx-auto size-8 text-muted-foreground/50 mb-2" />
              <p className="text-sm text-muted-foreground">Document upload will be available after creation</p>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Commission Rate (%)</Label>
              <Input
                type="number"
                min="0"
                max="100"
                step="0.5"
                value={form.commissionRate}
                onChange={(e) => updateForm('commissionRate', e.target.value)}
              />
              <p className="text-xs text-muted-foreground">Default is 10%. This is the platform commission percentage on each sale.</p>
            </div>
            <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/30 p-4 space-y-2">
              <p className="text-sm font-medium text-emerald-800 dark:text-emerald-300">Commission Tiers</p>
              <div className="text-xs space-y-1 text-emerald-700 dark:text-emerald-400">
                <p>• Starter (৳0-50K): 10%</p>
                <p>• Growth (৳50K-200K): 8%</p>
                <p>• Professional (৳200K-500K): 6%</p>
                <p>• Enterprise (৳500K+): 5%</p>
              </div>
            </div>
            <div className="rounded-lg border p-4">
              <p className="text-sm font-medium mb-2">Summary</p>
              <div className="text-sm space-y-1">
                <p><span className="text-muted-foreground">Store:</span> {form.storeName || '—'}</p>
                <p><span className="text-muted-foreground">Phone:</span> {form.phone || '—'}</p>
                <p><span className="text-muted-foreground">Bank:</span> {form.bankName || '—'}</p>
                <p><span className="text-muted-foreground">Commission:</span> {form.commissionRate}%</p>
              </div>
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex justify-between pt-4">
          <Button variant="outline" onClick={prevStep} disabled={step === 1}>
            <ChevronLeft className="mr-1 size-4" />
            Back
          </Button>
          {step < 4 ? (
            <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={nextStep}>
              Next
              <ChevronRight className="ml-1 size-4" />
            </Button>
          ) : (
            <Button className="bg-emerald-600 hover:bg-emerald-700" disabled={loading} onClick={handleSubmit}>
              <Check className="mr-1.5 size-4" />
              Create Vendor
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default VendorOnboardingDialog;
