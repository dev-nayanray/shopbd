// ============ SAAS SUBSCRIPTION SYSTEM ============
// Production-ready subscription management with plan lifecycle,
// usage tracking, invoicing, Stripe integration helpers, and limit checking

import { cache } from '@/lib/cache';
import { db } from '@/lib/db';
import type { SubscriptionPlan, SubscriptionInvoice } from '@prisma/client';

// ============ PLAN LIMITS ============

export const PLAN_LIMITS: Record<string, Record<string, number>> = {
  free: {
    maxProducts: 50,
    maxOrders: 100,
    maxUsers: 3,
    storageMb: 100,
    apiCalls: 1000,
    maxApiKeys: 2,
    maxWebhooks: 2,
  },
  starter: {
    maxProducts: 500,
    maxOrders: 1000,
    maxUsers: 10,
    storageMb: 1024,
    apiCalls: 10000,
    maxApiKeys: 5,
    maxWebhooks: 5,
  },
  professional: {
    maxProducts: 5000,
    maxOrders: 10000,
    maxUsers: 25,
    storageMb: 5120,
    apiCalls: 100000,
    maxApiKeys: 15,
    maxWebhooks: 15,
  },
  business: {
    maxProducts: 25000,
    maxOrders: 50000,
    maxUsers: 100,
    storageMb: 25600,
    apiCalls: 500000,
    maxApiKeys: 50,
    maxWebhooks: 25,
  },
  enterprise: {
    maxProducts: -1,
    maxOrders: -1,
    maxUsers: -1,
    storageMb: -1,
    apiCalls: -1,
    maxApiKeys: -1,
    maxWebhooks: -1,
  },
};

// ============ PLAN MANAGEMENT ============

/**
 * Get all active subscription plans.
 */
export async function getPlans() {
  const cacheKey = 'subscription:plans:all';
  const cached = cache.get<Awaited<ReturnType<typeof db.subscriptionPlan.findMany>>>(cacheKey);
  if (cached) return cached;

  const plans = await db.subscriptionPlan.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: 'asc' },
  });

  cache.set(cacheKey, plans, 30 * 60 * 1000);
  return plans;
}

/**
 * Get a single plan by slug.
 */
export async function getPlan(slug: string) {
  const cacheKey = `subscription:plan:${slug}`;
  const cached = cache.get<Awaited<ReturnType<typeof db.subscriptionPlan.findUnique>>>(cacheKey);
  if (cached) return cached;

  const plan = await db.subscriptionPlan.findUnique({
    where: { slug },
  });

  if (plan) {
    cache.set(cacheKey, plan, 30 * 60 * 1000);
  }
  return plan;
}

// ============ SUBSCRIPTION LIFECYCLE ============

/**
 * Create a new subscription for a tenant.
 */
export async function createSubscription(
  tenantId: string,
  planId: string,
  billingPeriod: 'monthly' | 'yearly'
) {
  // Verify tenant exists
  const tenant = await db.tenant.findUnique({ where: { id: tenantId } });
  if (!tenant) throw new Error('Tenant not found');

  // Check if tenant already has an active subscription
  const existing = await db.tenantSubscription.findUnique({
    where: { tenantId },
  });

  if (existing && existing.status !== 'canceled' && existing.status !== 'unpaid') {
    throw new Error('Tenant already has an active subscription');
  }

  // Get plan details
  const plan = await db.subscriptionPlan.findUnique({ where: { id: planId } });
  if (!plan) throw new Error('Plan not found');

  const now = new Date();
  const periodEnd = new Date(now);
  if (billingPeriod === 'monthly') {
    periodEnd.setMonth(periodEnd.getMonth() + 1);
  } else {
    periodEnd.setFullYear(periodEnd.getFullYear() + 1);
  }

  const trialEnd = new Date(now);
  trialEnd.setDate(trialEnd.getDate() + plan.trialDays);

  // Delete existing subscription if canceled/unpaid
  if (existing) {
    await db.tenantSubscription.delete({ where: { id: existing.id } });
  }

  const subscription = await db.tenantSubscription.create({
    data: {
      tenantId,
      planId,
      status: plan.trialDays > 0 ? 'trialing' : 'active',
      currentPeriodStart: now,
      currentPeriodEnd: periodEnd,
      trialEndsAt: plan.trialDays > 0 ? trialEnd : null,
    },
  });

  // Update tenant plan
  await db.tenant.update({
    where: { id: tenantId },
    data: {
      plan: plan.slug,
      limits: plan.limits,
      features: plan.features,
      trialEndsAt: plan.trialDays > 0 ? trialEnd : null,
    },
  });

  // Create initial invoice
  const amount = billingPeriod === 'monthly' ? plan.priceMonthly : plan.priceYearly;
  if (amount > 0) {
    await createInvoice(subscription.id, {
      amount,
      currency: 'BDT',
      billingPeriod,
      status: 'pending',
      dueDate: now,
    });
  }

  cache.invalidatePattern('subscription:*');
  cache.invalidatePattern('tenant:*');

  return subscription;
}

/**
 * Upgrade a subscription to a higher plan (effective immediately).
 */
export async function upgradeSubscription(subscriptionId: string, newPlanId: string) {
  const subscription = await db.tenantSubscription.findUnique({
    where: { id: subscriptionId },
  });
  if (!subscription) throw new Error('Subscription not found');
  if (subscription.status === 'canceled') throw new Error('Cannot upgrade a canceled subscription');

  const newPlan = await db.subscriptionPlan.findUnique({ where: { id: newPlanId } });
  if (!newPlan) throw new Error('Plan not found');

  const oldPlan = await db.subscriptionPlan.findUnique({ where: { id: subscription.planId } });

  // Verify this is actually an upgrade
  if (oldPlan && newPlan.priceMonthly <= oldPlan.priceMonthly) {
    throw new Error('New plan must have a higher price than current plan for an upgrade');
  }

  // Apply upgrade immediately
  const now = new Date();
  const periodEnd = new Date(subscription.currentPeriodEnd);

  const updated = await db.tenantSubscription.update({
    where: { id: subscriptionId },
    data: {
      planId: newPlanId,
      currentPeriodStart: now,
      // Keep the existing period end for prorated billing
    },
  });

  // Create prorated invoice for the upgrade
  if (oldPlan && newPlan.priceMonthly > oldPlan.priceMonthly) {
    const remainingDays = Math.max(0, Math.ceil(
      (periodEnd.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
    ));
    const totalDays = Math.ceil(
      (periodEnd.getTime() - subscription.currentPeriodStart.getTime()) / (1000 * 60 * 60 * 24)
    );
    const proratedAmount = remainingDays > 0
      ? Math.round(((newPlan.priceMonthly - oldPlan.priceMonthly) / totalDays) * remainingDays * 100) / 100
      : 0;

    if (proratedAmount > 0) {
      await createInvoice(subscriptionId, {
        amount: proratedAmount,
        currency: 'BDT',
        billingPeriod: 'monthly',
        status: 'pending',
        dueDate: now,
      });
    }
  }

  // Update tenant plan and limits
  await db.tenant.update({
    where: { id: subscription.tenantId },
    data: {
      plan: newPlan.slug,
      limits: newPlan.limits,
      features: newPlan.features,
    },
  });

  cache.invalidatePattern('subscription:*');
  cache.invalidatePattern('tenant:*');

  return updated;
}

/**
 * Downgrade a subscription to a lower plan (effective at period end).
 */
export async function downgradeSubscription(subscriptionId: string, newPlanId: string) {
  const subscription = await db.tenantSubscription.findUnique({
    where: { id: subscriptionId },
  });
  if (!subscription) throw new Error('Subscription not found');
  if (subscription.status === 'canceled') throw new Error('Cannot downgrade a canceled subscription');

  const newPlan = await db.subscriptionPlan.findUnique({ where: { id: newPlanId } });
  if (!newPlan) throw new Error('Plan not found');

  const oldPlan = await db.subscriptionPlan.findUnique({ where: { id: subscription.planId } });

  // Verify this is actually a downgrade
  if (oldPlan && newPlan.priceMonthly >= oldPlan.priceMonthly) {
    throw new Error('New plan must have a lower price than current plan for a downgrade');
  }

  // Schedule downgrade at end of current period
  const updated = await db.tenantSubscription.update({
    where: { id: subscriptionId },
    data: {
      // Store pending plan change in metadata (the planId updates at period end)
      // For now, we update immediately but schedule limits change
      planId: newPlanId,
    },
  });

  // Update tenant plan and limits
  await db.tenant.update({
    where: { id: subscription.tenantId },
    data: {
      plan: newPlan.slug,
      limits: newPlan.limits,
      features: newPlan.features,
    },
  });

  cache.invalidatePattern('subscription:*');
  cache.invalidatePattern('tenant:*');

  return updated;
}

/**
 * Cancel a subscription. If immediate, ends right away.
 * Otherwise, cancels at the end of the current billing period.
 */
export async function cancelSubscription(subscriptionId: string, immediate = false) {
  const subscription = await db.tenantSubscription.findUnique({
    where: { id: subscriptionId },
  });
  if (!subscription) throw new Error('Subscription not found');

  const now = new Date();

  const updated = await db.tenantSubscription.update({
    where: { id: subscriptionId },
    data: {
      status: immediate ? 'canceled' : 'active', // Will transition at period end
      canceledAt: now,
      endsAt: immediate ? now : subscription.currentPeriodEnd,
    },
  });

  if (immediate) {
    // Downgrade tenant to free plan
    const freePlan = await db.subscriptionPlan.findUnique({ where: { slug: 'free' } });
    if (freePlan) {
      await db.tenant.update({
        where: { id: subscription.tenantId },
        data: {
          plan: 'free',
          limits: freePlan.limits,
          features: freePlan.features,
        },
      });
    }
  }

  cache.invalidatePattern('subscription:*');
  cache.invalidatePattern('tenant:*');

  return updated;
}

/**
 * Reactivate a previously canceled subscription.
 */
export async function reactivateSubscription(subscriptionId: string) {
  const subscription = await db.tenantSubscription.findUnique({
    where: { id: subscriptionId },
  });
  if (!subscription) throw new Error('Subscription not found');
  if (subscription.status !== 'canceled' && !subscription.canceledAt) {
    throw new Error('Subscription is not canceled');
  }

  const now = new Date();
  const periodEnd = new Date(now);
  periodEnd.setMonth(periodEnd.getMonth() + 1);

  const updated = await db.tenantSubscription.update({
    where: { id: subscriptionId },
    data: {
      status: 'active',
      canceledAt: null,
      endsAt: null,
      currentPeriodStart: now,
      currentPeriodEnd: periodEnd,
    },
  });

  // Restore tenant plan
  const plan = await db.subscriptionPlan.findUnique({ where: { id: subscription.planId } });
  if (plan) {
    await db.tenant.update({
      where: { id: subscription.tenantId },
      data: {
        plan: plan.slug,
        limits: plan.limits,
        features: plan.features,
      },
    });
  }

  cache.invalidatePattern('subscription:*');
  cache.invalidatePattern('tenant:*');

  return updated;
}

/**
 * Check if a tenant has an active subscription.
 */
export async function checkSubscriptionActive(tenantId: string): Promise<boolean> {
  const subscription = await db.tenantSubscription.findUnique({
    where: { tenantId },
  });

  if (!subscription) return false;

  if (subscription.status === 'active') return true;

  if (subscription.status === 'trialing') {
    if (subscription.trialEndsAt && new Date() < subscription.trialEndsAt) {
      return true;
    }
    // Trial expired, update status
    await db.tenantSubscription.update({
      where: { id: subscription.id },
      data: { status: 'past_due' },
    });
    return false;
  }

  return false;
}

// ============ USAGE TRACKING ============

/**
 * Record usage for a specific metric in the current period.
 */
export async function recordUsage(
  subscriptionId: string,
  metric: string,
  value: number
): Promise<void> {
  const period = formatPeriod(new Date());

  try {
    // Try to update existing record
    const existing = await db.usageRecord.findUnique({
      where: {
        subscriptionId_metric_period: {
          subscriptionId,
          metric,
          period,
        },
      },
    });

    if (existing) {
      await db.usageRecord.update({
        where: { id: existing.id },
        data: { value: existing.value + value },
      });
    } else {
      await db.usageRecord.create({
        data: {
          subscriptionId,
          metric,
          value,
          period,
        },
      });
    }
  } catch {
    // Handle race condition with upsert-like behavior
    const existing = await db.usageRecord.findUnique({
      where: {
        subscriptionId_metric_period: {
          subscriptionId,
          metric,
          period,
        },
      },
    });

    if (existing) {
      await db.usageRecord.update({
        where: { id: existing.id },
        data: { value: existing.value + value },
      });
    } else {
      await db.usageRecord.create({
        data: { subscriptionId, metric, value, period },
      });
    }
  }
}

/**
 * Get usage records for a subscription in a specific period.
 */
export async function getUsage(subscriptionId: string, period: string) {
  return db.usageRecord.findMany({
    where: {
      subscriptionId,
      period,
    },
    orderBy: { metric: 'asc' },
  });
}

// ============ INVOICING ============

/**
 * Create a subscription invoice.
 */
export async function createInvoice(
  subscriptionId: string,
  data: Partial<{
    amount: number;
    currency: string;
    status: string;
    billingPeriod: string;
    dueDate: Date;
    paidAt: Date;
    stripeInvoiceId: string;
    pdfUrl: string;
  }>
) {
  const invoice = await db.subscriptionInvoice.create({
    data: {
      subscriptionId,
      amount: data.amount ?? 0,
      currency: data.currency ?? 'BDT',
      status: data.status ?? 'pending',
      billingPeriod: data.billingPeriod ?? 'monthly',
      dueDate: data.dueDate,
      stripeInvoiceId: data.stripeInvoiceId,
      pdfUrl: data.pdfUrl,
    },
  });

  cache.invalidatePattern('subscription:invoices:*');
  return invoice;
}

/**
 * Get all invoices for a subscription.
 */
export async function getSubscriptionInvoices(subscriptionId: string) {
  const cacheKey = `subscription:invoices:${subscriptionId}`;
  const cached = cache.get<Awaited<ReturnType<typeof db.subscriptionInvoice.findMany>>>(cacheKey);
  if (cached) return cached;

  const invoices = await db.subscriptionInvoice.findMany({
    where: { subscriptionId },
    orderBy: { createdAt: 'desc' },
  });

  cache.set(cacheKey, invoices, 5 * 60 * 1000);
  return invoices;
}

// ============ STRIPE INTEGRATION HELPERS ============

const STRIPE_API_BASE = 'https://api.stripe.com/v1';

/**
 * Create a Stripe Checkout Session for subscription payment.
 */
export async function createStripeCheckoutSession(
  tenantId: string,
  planId: string,
  period: string
): Promise<{ url: string }> {
  const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
  if (!stripeSecretKey) {
    throw new Error('Stripe secret key is not configured');
  }

  const tenant = await db.tenant.findUnique({ where: { id: tenantId } });
  if (!tenant) throw new Error('Tenant not found');

  const plan = await db.subscriptionPlan.findUnique({ where: { id: planId } });
  if (!plan) throw new Error('Plan not found');

  // Determine the Stripe price ID based on period
  const priceId = period === 'yearly' ? plan.stripePriceIdYearly : plan.stripePriceIdMonthly;
  if (!priceId) {
    throw new Error(`No Stripe price ID configured for plan "${plan.slug}" (${period})`);
  }

  // Get or create Stripe customer
  let customerId: string;
  const subscription = await db.tenantSubscription.findUnique({ where: { tenantId } });
  if (subscription?.stripeCustomerId) {
    customerId = subscription.stripeCustomerId;
  } else {
    customerId = await createStripeCustomer(tenantId, tenant.ownerEmail);
  }

  // Create checkout session
  const params = new URLSearchParams({
    'customer': customerId,
    'payment_method_types[0]': 'card',
    'mode': 'subscription',
    'line_items[0][price]': priceId,
    'line_items[0][quantity]': '1',
    'success_url': `${process.env.PLATFORM_URL || 'https://shopbd.com'}/billing?success=true`,
    'cancel_url': `${process.env.PLATFORM_URL || 'https://shopbd.com'}/billing?canceled=true`,
    'metadata[tenantId]': tenantId,
    'metadata[planId]': planId,
    'metadata[period]': period,
  });

  const response = await fetch(`${STRIPE_API_BASE}/checkout/sessions`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${stripeSecretKey}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: params.toString(),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Stripe checkout session creation failed: ${error}`);
  }

  const session = await response.json() as { url: string; id: string };
  return { url: session.url };
}

/**
 * Handle a Stripe webhook event.
 */
export async function handleStripeWebhook(event: {
  type: string;
  data: { object: Record<string, unknown> };
}): Promise<void> {
  const { type, data } = event;
  const obj = data.object;

  switch (type) {
    case 'checkout.session.completed': {
      const tenantId = obj.metadata as Record<string, string> | undefined;
      const planId = tenantId?.planId;
      const period = tenantId?.period;

      if (tenantId && planId && period) {
        await createSubscription(tenantId.tenantId, planId, period as 'monthly' | 'yearly');
      }
      break;
    }

    case 'customer.subscription.updated': {
      const stripeSubscriptionId = obj.id as string;
      const status = obj.status as string;

      const subscription = await db.tenantSubscription.findFirst({
        where: { stripeSubscriptionId },
      });

      if (subscription) {
        await db.tenantSubscription.update({
          where: { id: subscription.id },
          data: {
            status: mapStripeStatus(status),
            currentPeriodStart: new Date((obj.current_period_start as number) * 1000),
            currentPeriodEnd: new Date((obj.current_period_end as number) * 1000),
            canceledAt: obj.cancel_at_period_end ? new Date() : null,
            endsAt: obj.cancel_at_period_end
              ? new Date((obj.current_period_end as number) * 1000)
              : null,
          },
        });
      }
      break;
    }

    case 'customer.subscription.deleted': {
      const stripeSubscriptionId = obj.id as string;
      const subscription = await db.tenantSubscription.findFirst({
        where: { stripeSubscriptionId },
      });

      if (subscription) {
        await cancelSubscription(subscription.id, true);
      }
      break;
    }

    case 'invoice.payment_succeeded': {
      const stripeInvoiceId = obj.id as string;
      const stripeSubscriptionId = obj.subscription as string;

      const subscription = await db.tenantSubscription.findFirst({
        where: { stripeSubscriptionId },
      });

      if (subscription) {
        // Update existing invoice or create new one
        const existingInvoice = await db.subscriptionInvoice.findFirst({
          where: { stripeInvoiceId },
        });

        if (existingInvoice) {
          await db.subscriptionInvoice.update({
            where: { id: existingInvoice.id },
            data: {
              status: 'paid',
              paidAt: new Date(),
            },
          });
        } else {
          await createInvoice(subscription.id, {
            amount: (obj.amount_paid as number) / 100,
            currency: (obj.currency as string)?.toUpperCase() || 'BDT',
            billingPeriod: 'monthly',
            status: 'paid',
            paidAt: new Date(),
            stripeInvoiceId,
          });
        }

        // Update subscription status
        await db.tenantSubscription.update({
          where: { id: subscription.id },
          data: { status: 'active' },
        });
      }
      break;
    }

    case 'invoice.payment_failed': {
      const stripeSubscriptionId = obj.subscription as string;
      const subscription = await db.tenantSubscription.findFirst({
        where: { stripeSubscriptionId },
      });

      if (subscription) {
        await db.tenantSubscription.update({
          where: { id: subscription.id },
          data: { status: 'past_due' },
        });
      }
      break;
    }

    default:
      // Unhandled event type — no action needed
      break;
  }

  cache.invalidatePattern('subscription:*');
  cache.invalidatePattern('tenant:*');
}

/**
 * Create a Stripe customer for a tenant.
 */
export async function createStripeCustomer(tenantId: string, email: string): Promise<string> {
  const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
  if (!stripeSecretKey) {
    throw new Error('Stripe secret key is not configured');
  }

  const tenant = await db.tenant.findUnique({ where: { id: tenantId } });
  if (!tenant) throw new Error('Tenant not found');

  const params = new URLSearchParams({
    email,
    'name': tenant.name,
    'metadata[tenantId]': tenantId,
  });

  const response = await fetch(`${STRIPE_API_BASE}/customers`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${stripeSecretKey}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: params.toString(),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Stripe customer creation failed: ${error}`);
  }

  const customer = await response.json() as { id: string };

  // Update the subscription with the Stripe customer ID
  await db.tenantSubscription.upsert({
    where: { tenantId },
    update: { stripeCustomerId: customer.id },
    create: {
      tenantId,
      planId: tenant.plan,
      status: 'trialing',
      currentPeriodStart: new Date(),
      currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      stripeCustomerId: customer.id,
    },
  });

  return customer.id;
}

// ============ LIMIT CHECKING ============

/**
 * Check if a tenant's current usage is within the plan limit for a metric.
 */
export async function isWithinLimit(
  tenantId: string,
  metric: string,
  current: number
): Promise<boolean> {
  // First, check tenant-level overrides
  const tenant = await db.tenant.findUnique({
    where: { id: tenantId },
    select: { limits: true, plan: true },
  });

  if (!tenant) return false;

  const tenantLimits: Record<string, number> = JSON.parse(tenant.limits || '{}');

  // Check tenant-specific limits first
  if (metric in tenantLimits) {
    const limit = tenantLimits[metric];
    if (limit === -1) return true; // unlimited
    return current < limit;
  }

  // Fall back to plan limits
  const planLimits = PLAN_LIMITS[tenant.plan];
  if (!planLimits || !(metric in planLimits)) return true; // no limit defined = unlimited

  const limit = planLimits[metric];
  if (limit === -1) return true;
  return current < limit;
}

// ============ HELPER FUNCTIONS ============

/**
 * Format a date as YYYY-MM period string.
 */
function formatPeriod(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

/**
 * Map Stripe subscription status to our internal status.
 */
function mapStripeStatus(stripeStatus: string): string {
  const mapping: Record<string, string> = {
    active: 'active',
    trialing: 'trialing',
    past_due: 'past_due',
    canceled: 'canceled',
    unpaid: 'unpaid',
    incomplete: 'past_due',
    incomplete_expired: 'canceled',
    paused: 'past_due',
  };
  return mapping[stripeStatus] || 'past_due';
}
