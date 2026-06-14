'use client';

import {
  Copy,
  ArrowRight,
  GitBranch,
  ShoppingCart,
  Package,
  Star,
  CreditCard,
  Tag,
} from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useUIStore } from '@/stores/ui-store';

interface WorkflowTemplate {
  name: string;
  desc: string;
  trigger: string;
  steps: string[];
  icon: React.ElementType;
  color: string;
}

const workflowTemplates: WorkflowTemplate[] = [
  { name: 'Order Confirmation', desc: 'Auto-send order confirmation emails and update inventory when orders are placed', trigger: 'order.created', steps: ['Validate Order', 'Send Confirmation Email', 'Update Inventory', 'Notify Warehouse'], icon: ShoppingCart, color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300' },
  { name: 'Abandoned Cart', desc: 'Follow up with customers who left items in cart without purchasing', trigger: 'cart.abandoned', steps: ['Wait 2 hours', 'Send Reminder Email', 'Wait 24 hours', 'Offer Discount', 'Notify Sales Team'], icon: ShoppingCart, color: 'bg-amber-100 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300' },
  { name: 'Low Stock Alert', desc: 'Monitor inventory and alert purchasing team when stock is low', trigger: 'inventory.low', steps: ['Check Stock Level', 'Create Reorder Request', 'Notify Purchasing', 'Update Forecast'], icon: Package, color: 'bg-sky-100 text-sky-700 dark:bg-sky-950/30 dark:text-sky-300' },
  { name: 'Review Request', desc: 'Automatically request reviews from customers after delivery', trigger: 'order.delivered', steps: ['Wait 3 days', 'Send Review Request', 'Check for Review', 'Send Thank You'], icon: Star, color: 'bg-purple-100 text-purple-700 dark:bg-purple-950/30 dark:text-purple-300' },
  { name: 'Payment Follow-up', desc: 'Follow up on pending payments and send reminders', trigger: 'payment.pending', steps: ['Wait 24h', 'Send Reminder', 'Wait 48h', 'Escalate to Support'], icon: CreditCard, color: 'bg-rose-100 text-rose-700 dark:bg-rose-950/30 dark:text-rose-300' },
  { name: 'Price Adjustment', desc: 'Automatically adjust prices based on competitor data and rules', trigger: 'schedule.daily', steps: ['Fetch Competitor Prices', 'Calculate Adjustment', 'Apply Rules', 'Update Prices'], icon: Tag, color: 'bg-orange-100 text-orange-700 dark:bg-orange-950/30 dark:text-orange-300' },
];

export function TemplatesTab() {
  const { setAdminSection } = useUIStore();

  const handleUseTemplate = (template: WorkflowTemplate) => {
    toast.success(`Template "${template.name}" loaded into builder`);
    setAdminSection('workflow-builder');
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold flex items-center gap-2"><Copy className="size-5 text-emerald-600" /> Workflow Templates</h2>
        <p className="text-sm text-muted-foreground">Start with a pre-built template and customize it to your needs</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {workflowTemplates.map((template, i) => (
          <Card key={i} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`p-1.5 rounded-lg ${template.color}`}>
                    <template.icon className="size-4" />
                  </div>
                  <CardTitle className="text-sm">{template.name}</CardTitle>
                </div>
                <Badge variant="outline" className="text-[10px]">{template.steps.length} steps</Badge>
              </div>
              <CardDescription className="text-xs mt-1">{template.desc}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-1 mb-3">
                {template.steps.map((step, j) => (
                  <div key={j} className="flex items-center gap-2 text-xs">
                    <ArrowRight className="size-3 text-muted-foreground" />
                    <span>{step}</span>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between">
                <Badge variant="secondary" className="text-[10px]">Trigger: {template.trigger}</Badge>
                <Button variant="outline" size="sm" onClick={() => handleUseTemplate(template)}>
                  <Copy className="size-3 mr-1" /> Use
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
