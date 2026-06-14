import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { type, data } = body;

    if (!type || !data) {
      return NextResponse.json({ success: false, error: 'Invalid webhook payload' }, { status: 400 });
    }

    switch (type) {
      case 'checkout.session.completed': {
        const session = data.object || data;
        const tenantId = session.metadata?.tenantId;
        const planId = session.metadata?.planId;
        const billingPeriod = session.metadata?.billingPeriod || 'monthly';

        if (tenantId && planId) {
          const existing = await db.tenantSubscription.findUnique({ where: { tenantId } });
          if (!existing) {
            const now = new Date();
            const periodEnd = new Date(now);
            if (billingPeriod === 'yearly') periodEnd.setFullYear(periodEnd.getFullYear() + 1);
            else periodEnd.setMonth(periodEnd.getMonth() + 1);

            await db.tenantSubscription.create({
              data: {
                tenantId,
                planId,
                status: 'active',
                currentPeriodStart: now,
                currentPeriodEnd: periodEnd,
                stripeSubscriptionId: session.subscription || session.id,
                stripeCustomerId: session.customer || null,
              },
            });

            const plan = await db.subscriptionPlan.findUnique({ where: { id: planId } });
            if (plan) {
              await db.tenant.update({ where: { id: tenantId }, data: { plan: plan.slug } });
            }
          }
        }
        break;
      }

      case 'customer.subscription.updated': {
        const sub = data.object || data;
        if (sub.metadata?.tenantId) {
          const subscription = await db.tenantSubscription.findUnique({
            where: { tenantId: sub.metadata.tenantId },
          });
          if (subscription && sub.plan?.id) {
            const newPlan = await db.subscriptionPlan.findFirst({
              where: { OR: [{ stripePriceIdMonthly: sub.plan.id }, { stripePriceIdYearly: sub.plan.id }] },
            });
            if (newPlan) {
              await db.tenantSubscription.update({
                where: { id: subscription.id },
                data: {
                  planId: newPlan.id,
                  status: sub.status === 'active' ? 'active' : sub.status,
                  currentPeriodStart: new Date(sub.current_period_start * 1000),
                  currentPeriodEnd: new Date(sub.current_period_end * 1000),
                },
              });
            }
          }
        }
        break;
      }

      case 'customer.subscription.deleted': {
        const sub = data.object || data;
        if (sub.metadata?.tenantId) {
          await db.tenantSubscription.updateMany({
            where: { tenantId: sub.metadata.tenantId, stripeSubscriptionId: sub.id },
            data: { status: 'canceled', canceledAt: new Date(), endsAt: new Date() },
          });
        }
        break;
      }

      case 'invoice.payment_succeeded': {
        const invoice = data.object || data;
        if (invoice.subscription) {
          const sub = await db.tenantSubscription.findFirst({
            where: { stripeSubscriptionId: invoice.subscription },
          });
          if (sub) {
            await db.subscriptionInvoice.create({
              data: {
                subscriptionId: sub.id,
                amount: invoice.amount_paid / 100,
                currency: invoice.currency?.toUpperCase() || 'BDT',
                status: 'paid',
                stripeInvoiceId: invoice.id,
                billingPeriod: invoice.lines?.data?.[0]?.plan?.interval || 'monthly',
                paidAt: new Date(),
                dueDate: new Date(),
              },
            });
            await db.tenantSubscription.update({
              where: { id: sub.id },
              data: { status: 'active' },
            });
          }
        }
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = data.object || data;
        if (invoice.subscription) {
          const sub = await db.tenantSubscription.findFirst({
            where: { stripeSubscriptionId: invoice.subscription },
          });
          if (sub) {
            await db.subscriptionInvoice.create({
              data: {
                subscriptionId: sub.id,
                amount: invoice.amount_due / 100,
                currency: invoice.currency?.toUpperCase() || 'BDT',
                status: 'failed',
                stripeInvoiceId: invoice.id,
                billingPeriod: invoice.lines?.data?.[0]?.plan?.interval || 'monthly',
                dueDate: new Date(),
              },
            });
            await db.tenantSubscription.update({
              where: { id: sub.id },
              data: { status: 'past_due' },
            });
          }
        }
        break;
      }

      default:
        break;
    }

    return NextResponse.json({ success: true, received: true });
  } catch (error) {
    console.error('Error processing Stripe webhook:', error);
    return NextResponse.json({ success: false, error: 'Webhook processing failed' }, { status: 500 });
  }
}
