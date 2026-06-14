'use client';

import { ArrowLeft, ArrowRight, Check, Rocket, Store, ShoppingBag, CreditCard, Truck } from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

const STEPS = [
  { id: 1, title: 'Store Info', icon: Store },
  { id: 2, title: 'Products', icon: ShoppingBag },
  { id: 3, title: 'Payments', icon: CreditCard },
  { id: 4, title: 'Shipping', icon: Truck },
  { id: 5, title: 'Launch', icon: Rocket },
];

export function Wizard() {
  const [currentStep, setCurrentStep] = useState(1);
  const [completed, setCompleted] = useState<number[]>([]);
  const [storeData, setStoreData] = useState({ name: '', category: '', description: '', currency: 'BDT', paymentMethod: '', shippingZone: '' });

  const progress = (completed.length / STEPS.length) * 100;

  function next() {
    if (currentStep < STEPS.length) {
      if (!completed.includes(currentStep)) setCompleted(prev => [...prev, currentStep]);
      setCurrentStep(prev => prev + 1);
    }
  }

  function prev() {
    if (currentStep > 1) setCurrentStep(prev => prev - 1);
  }

  async function handleLaunch() {
    if (!completed.includes(currentStep)) setCompleted(prev => [...prev, currentStep]);
    toast.success('Store launched successfully! 🎉');
    try {
      await fetch('/api/phase6/onboarding', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...storeData, currentStep: 5, completionScore: 100 }),
      });
    } catch { /* silent */ }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Step {currentStep} of {STEPS.length}</span>
          <span className="text-sm font-medium">{Math.round(progress)}% complete</span>
        </div>
        <Progress value={progress} className="h-2 [&>div]:bg-emerald-500" />
        <div className="flex items-center justify-between">
          {STEPS.map(step => {
            const Icon = step.icon;
            const isDone = completed.includes(step.id);
            const isCurrent = step.id === currentStep;
            return (
              <button key={step.id} onClick={() => step.id <= Math.max(...completed, currentStep) && setCurrentStep(step.id)} className={`flex flex-col items-center gap-1 ${isCurrent ? 'text-emerald-600' : isDone ? 'text-emerald-500' : 'text-muted-foreground'}`}>
                <div className={`flex size-10 items-center justify-center rounded-full border-2 ${isCurrent ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/30' : isDone ? 'border-emerald-500 bg-emerald-100 dark:bg-emerald-950/50' : 'border-muted'}`}>
                  {isDone ? <Check className="size-4" /> : <Icon className="size-4" />}
                </div>
                <span className="text-xs font-medium">{step.title}</span>
              </button>
            );
          })}
        </div>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-lg">{STEPS[currentStep - 1].title}</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {currentStep === 1 && (
            <>
              <div><Label>Store Name</Label><Input value={storeData.name} onChange={e => setStoreData(p => ({ ...p, name: e.target.value }))} placeholder="My Awesome Store" /></div>
              <div><Label>Category</Label><Select value={storeData.category} onValueChange={v => setStoreData(p => ({ ...p, category: v }))}><SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger><SelectContent><SelectItem value="fashion">Fashion</SelectItem><SelectItem value="electronics">Electronics</SelectItem><SelectItem value="grocery">Grocery</SelectItem><SelectItem value="multi-vendor">Multi-Vendor</SelectItem></SelectContent></Select></div>
              <div><Label>Description</Label><Textarea value={storeData.description} onChange={e => setStoreData(p => ({ ...p, description: e.target.value }))} placeholder="Brief description of your store" /></div>
              <div><Label>Currency</Label><Select value={storeData.currency} onValueChange={v => setStoreData(p => ({ ...p, currency: v }))}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="BDT">BDT (৳)</SelectItem><SelectItem value="USD">USD ($)</SelectItem></SelectContent></Select></div>
            </>
          )}
          {currentStep === 2 && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">Add your first products. You can import or add manually.</p>
              <div className="grid gap-3 sm:grid-cols-2">
                {['Add Product Manually', 'Import from CSV', 'Import from Shopify', 'Import from WooCommerce'].map((opt, i) => (
                  <button key={i} className="p-4 rounded-lg border-2 border-dashed hover:border-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 text-left transition-colors">
                    <ShoppingBag className="size-5 text-emerald-500 mb-2" /><p className="text-sm font-medium">{opt}</p>
                  </button>
                ))}
              </div>
            </div>
          )}
          {currentStep === 3 && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">Configure your payment methods.</p>
              {['bKash', 'SSLCommerz', 'Nagad', 'Cash on Delivery'].map(pm => (
                <label key={pm} className="flex items-center gap-3 p-3 rounded-lg border cursor-pointer hover:bg-muted/50">
                  <input type="checkbox" className="accent-emerald-600" checked={storeData.paymentMethod === pm || storeData.paymentMethod === 'multiple'} onChange={() => setStoreData(p => ({ ...p, paymentMethod: pm }))} />
                  <span className="text-sm font-medium">{pm}</span>
                </label>
              ))}
            </div>
          )}
          {currentStep === 4 && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">Set up your shipping zones.</p>
              <div><Label>Default Shipping Zone</Label><Select value={storeData.shippingZone} onValueChange={v => setStoreData(p => ({ ...p, shippingZone: v }))}><SelectTrigger><SelectValue placeholder="Select zone" /></SelectTrigger><SelectContent><SelectItem value="dhaka">Dhaka (Inside)</SelectItem><SelectItem value="dhaka-sub">Dhaka Suburb</SelectItem><SelectItem value="national">National</SelectItem></SelectContent></Select></div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div><Label>Standard Rate (৳)</Label><Input type="number" defaultValue="60" /></div>
                <div><Label>Express Rate (৳)</Label><Input type="number" defaultValue="120" /></div>
              </div>
            </div>
          )}
          {currentStep === 5 && (
            <div className="text-center space-y-4">
              <div className="flex size-16 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950/30 mx-auto"><Rocket className="size-8 text-emerald-600" /></div>
              <h3 className="text-xl font-bold">Ready to Launch!</h3>
              <p className="text-sm text-muted-foreground max-w-md mx-auto">Your store &quot;{storeData.name || 'My Store'}&quot; is configured and ready to go live.</p>
              <div className="grid gap-2 max-w-xs mx-auto text-left">
                {STEPS.slice(0, 4).map(s => <div key={s.id} className="flex items-center gap-2 text-sm"><Check className="size-4 text-emerald-500" />{s.title} configured</div>)}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between pt-4">
            <Button variant="outline" onClick={prev} disabled={currentStep === 1}><ArrowLeft className="mr-1 size-4" />Back</Button>
            {currentStep < STEPS.length ? (
              <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={next}>Next<ArrowRight className="ml-1 size-4" /></Button>
            ) : (
              <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleLaunch}><Rocket className="mr-1 size-4" />Launch Store</Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default Wizard;
