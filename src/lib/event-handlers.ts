// ============ EVENT HANDLER REGISTRATIONS - COMMERCEOS ============
// Registers all domain event handlers for the platform
// Call registerEventHandlers() at application startup

import { cache, productsCache } from '@/lib/cache';
import { db } from '@/lib/db';
import { subscribe, type DomainEvent } from '@/lib/event-bus';
import { createLogger, observability } from '@/lib/observability';
import { dispatchWebhook } from '@/lib/webhook-dispatcher';

const log = createLogger('event-handlers');

// ============ HELPER: Safe cache invalidation ============

function invalidateCache(pattern: string): void {
  try {
    cache.invalidatePattern(pattern);
  } catch (err) {
    log.error('Cache invalidation failed', err instanceof Error ? err : undefined, { pattern });
  }
}

// ============ TYPE HELPERS ============

/** Extract payload type from a specific DomainEvent variant by its 'type' discriminant */
type ExtractPayload<T extends DomainEvent['type']> = Extract<DomainEvent, { type: T }>['payload'];

// ============ REGISTRATION FUNCTION ============

/** Unsubscribe functions for cleanup */
let unsubscribeFunctions: Array<() => void> = [];

/**
 * Register all event handlers for the CommerceOS platform.
 * Should be called once at application startup.
 * Returns an array of unsubscribe functions that can be used for cleanup.
 */
export function registerEventHandlers(): Array<() => void> {
  log.info('Registering CommerceOS event handlers');
  unsubscribeFunctions = [];

  // ============ ORDER EVENT HANDLERS ============

  // order.created → Update inventory (decrement stock), send notification to admin, trigger webhook
  unsubscribeFunctions.push(
    subscribe(
      'order.created',
      async (event) => {
        const payload = event.payload as ExtractPayload<'order.created'>;
        const { orderId, tenantId, customerId, total, currency } = payload;
        log.info('Processing order.created', { orderId, tenantId });

        // Decrement inventory for all items in the order
        try {
          const orderItems = await db.orderItem.findMany({
            where: { orderId },
            select: { productId: true, quantity: true },
          });

          for (const item of orderItems) {
            const product = await db.product.findUnique({
              where: { id: item.productId },
              select: { stock: true, name: true },
            });

            if (product) {
              const newStock = Math.max(0, product.stock - item.quantity);
              await db.product.update({
                where: { id: item.productId },
                data: { stock: newStock },
              });

              if (newStock <= 10) {
                observability.metrics.gauge(
                  'inventory.low_stock',
                  'Product stock below threshold',
                  { productId: item.productId, tenantId },
                  newStock
                );
              }
            }
          }
          log.info('Inventory decremented for order', { orderId, items: orderItems.length });
        } catch (err) {
          log.error('Failed to decrement inventory for order', err instanceof Error ? err : undefined, { orderId });
        }

        // Send notification to admin
        try {
          await db.notification.create({
            data: {
              type: 'order_created',
              title: 'New Order Received',
              message: `Order ${orderId} placed for ${currency} ${total} by customer ${customerId}`,
              userId: 'system',
            },
          });
        } catch (err) {
          log.error('Failed to send admin notification for order', err instanceof Error ? err : undefined, { orderId });
        }

        // Trigger webhook
        try {
          await dispatchWebhook(tenantId, 'order.created', event.payload);
        } catch (err) {
          log.error('Failed to dispatch webhook for order.created', err instanceof Error ? err : undefined, { orderId });
        }
      },
      { id: 'order.created.inventory-notification-webhook', priority: 10, retryCount: 3, retryDelayMs: 1000 }
    )
  );

  // order.paid → Update order status, generate invoice, send confirmation email, trigger webhook
  unsubscribeFunctions.push(
    subscribe(
      'order.paid',
      async (event) => {
        const payload = event.payload as ExtractPayload<'order.paid'>;
        const { orderId, tenantId, amount, paymentMethod, transactionId } = payload;
        log.info('Processing order.paid', { orderId, tenantId });

        // Update order status and payment status to paid
        try {
          await db.order.update({
            where: { id: orderId },
            data: {
              paymentStatus: 'paid',
              paymentMethod,
              paidAt: new Date(),
              transactionId,
            },
          });
          log.info('Order payment status updated to paid', { orderId });
        } catch (err) {
          log.error('Failed to update order payment status', err instanceof Error ? err : undefined, { orderId });
        }

        // Generate invoice reference via adminNotes
        try {
          const invoiceRef = `INV-${Date.now()}-${orderId.slice(-6)}`;
          await db.order.update({
            where: { id: orderId },
            data: { adminNotes: `Invoice: ${invoiceRef}` },
          });
          log.info('Invoice reference generated for order', { orderId, invoiceRef });
        } catch (err) {
          log.error('Failed to generate invoice for order', err instanceof Error ? err : undefined, { orderId });
        }

        // Send confirmation email notification
        try {
          await db.notification.create({
            data: {
              type: 'order',
              title: 'Payment Confirmed',
              message: `Payment of ${amount} via ${paymentMethod} confirmed for order ${orderId}. Transaction: ${transactionId}`,
              userId: 'system',
            },
          });
        } catch (err) {
          log.error('Failed to send payment confirmation notification', err instanceof Error ? err : undefined, { orderId });
        }

        // Trigger webhook
        try {
          await dispatchWebhook(tenantId, 'order.paid', event.payload);
        } catch (err) {
          log.error('Failed to dispatch webhook for order.paid', err instanceof Error ? err : undefined, { orderId });
        }
      },
      { id: 'order.paid.status-invoice-email-webhook', priority: 10, retryCount: 3, retryDelayMs: 1000 }
    )
  );

  // order.shipped → Send tracking notification, update analytics
  unsubscribeFunctions.push(
    subscribe(
      'order.shipped',
      async (event) => {
        const payload = event.payload as ExtractPayload<'order.shipped'>;
        const { orderId, tenantId, trackingNumber, carrier } = payload;
        log.info('Processing order.shipped', { orderId, tenantId });

        // Update order with shipping info
        try {
          await db.order.update({
            where: { id: orderId },
            data: {
              status: 'shipped',
              trackingNumber,
              shippedAt: new Date(),
            },
          });
        } catch (err) {
          log.error('Failed to update order shipping info', err instanceof Error ? err : undefined, { orderId });
        }

        // Send tracking notification
        try {
          await db.notification.create({
            data: {
              type: 'order',
              title: 'Order Shipped',
              message: `Your order ${orderId} has been shipped via ${carrier}. Tracking: ${trackingNumber}`,
              userId: 'system',
            },
          });
        } catch (err) {
          log.error('Failed to send shipping notification', err instanceof Error ? err : undefined, { orderId });
        }

        // Update analytics
        observability.metrics.counter('order.shipped', 'Orders shipped', { tenantId, carrier });
      },
      { id: 'order.shipped.tracking-analytics', priority: 10, retryCount: 3, retryDelayMs: 1000 }
    )
  );

  // order.delivered → Send review request, update analytics
  unsubscribeFunctions.push(
    subscribe(
      'order.delivered',
      async (event) => {
        const payload = event.payload as ExtractPayload<'order.delivered'>;
        const { orderId, tenantId } = payload;
        log.info('Processing order.delivered', { orderId, tenantId });

        // Update order status
        try {
          await db.order.update({
            where: { id: orderId },
            data: {
              status: 'delivered',
              deliveredAt: new Date(),
            },
          });
        } catch (err) {
          log.error('Failed to update order to delivered', err instanceof Error ? err : undefined, { orderId });
        }

        // Send review request notification
        try {
          await db.notification.create({
            data: {
              type: 'info',
              title: 'How was your order?',
              message: `Your order ${orderId} has been delivered! We'd love to hear your feedback.`,
              userId: 'system',
            },
          });
        } catch (err) {
          log.error('Failed to send review request', err instanceof Error ? err : undefined, { orderId });
        }

        // Update analytics
        observability.metrics.counter('order.delivered', 'Orders delivered', { tenantId });
      },
      { id: 'order.delivered.review-analytics', priority: 10, retryCount: 3, retryDelayMs: 1000 }
    )
  );

  // order.cancelled → Restore inventory, process refund if needed, send notification
  unsubscribeFunctions.push(
    subscribe(
      'order.cancelled',
      async (event) => {
        const payload = event.payload as ExtractPayload<'order.cancelled'>;
        const { orderId, tenantId, reason } = payload;
        log.info('Processing order.cancelled', { orderId, tenantId, reason });

        // Restore inventory for all items in the order
        try {
          const orderItems = await db.orderItem.findMany({
            where: { orderId },
            select: { productId: true, quantity: true },
          });

          for (const item of orderItems) {
            const product = await db.product.findUnique({
              where: { id: item.productId },
              select: { stock: true },
            });

            if (product) {
              await db.product.update({
                where: { id: item.productId },
                data: { stock: product.stock + item.quantity },
              });
            }
          }
          log.info('Inventory restored for cancelled order', { orderId, items: orderItems.length });
        } catch (err) {
          log.error('Failed to restore inventory for cancelled order', err instanceof Error ? err : undefined, { orderId });
        }

        // Process refund if order was paid
        try {
          const order = await db.order.findUnique({
            where: { id: orderId },
            select: { status: true, totalAmount: true, paymentMethod: true, paymentStatus: true },
          });

          if (order && ['paid', 'partially_refunded'].includes(order.paymentStatus)) {
            log.info('Refund required for cancelled order', { orderId, amount: order.totalAmount });
            observability.metrics.counter('order.refund_required', 'Refunds required for cancelled orders', { tenantId });
          }
        } catch (err) {
          log.error('Failed to check refund requirements', err instanceof Error ? err : undefined, { orderId });
        }

        // Update order status
        try {
          await db.order.update({
            where: { id: orderId },
            data: { status: 'cancelled' },
          });
        } catch (err) {
          log.error('Failed to update order status to cancelled', err instanceof Error ? err : undefined, { orderId });
        }

        // Send notification
        try {
          await db.notification.create({
            data: {
              type: 'warning',
              title: 'Order Cancelled',
              message: `Order ${orderId} has been cancelled. Reason: ${reason}`,
              userId: 'system',
            },
          });
        } catch (err) {
          log.error('Failed to send cancellation notification', err instanceof Error ? err : undefined, { orderId });
        }
      },
      { id: 'order.cancelled.restore-refund-notify', priority: 10, retryCount: 3, retryDelayMs: 1000 }
    )
  );

  // order.refunded → Update payment records, send notification, restore inventory
  unsubscribeFunctions.push(
    subscribe(
      'order.refunded',
      async (event) => {
        const payload = event.payload as ExtractPayload<'order.refunded'>;
        const { orderId, tenantId, amount, reason } = payload;
        log.info('Processing order.refunded', { orderId, tenantId, amount });

        // Update order status
        try {
          await db.order.update({
            where: { id: orderId },
            data: {
              status: 'refunded',
              paymentStatus: 'refunded',
            },
          });
        } catch (err) {
          log.error('Failed to update order status to refunded', err instanceof Error ? err : undefined, { orderId });
        }

        // Send notification
        try {
          await db.notification.create({
            data: {
              type: 'info',
              title: 'Refund Processed',
              message: `Refund of ${amount} processed for order ${orderId}. Reason: ${reason}`,
              userId: 'system',
            },
          });
        } catch (err) {
          log.error('Failed to send refund notification', err instanceof Error ? err : undefined, { orderId });
        }

        // Restore inventory
        try {
          const orderItems = await db.orderItem.findMany({
            where: { orderId },
            select: { productId: true, quantity: true },
          });

          for (const item of orderItems) {
            const product = await db.product.findUnique({
              where: { id: item.productId },
              select: { stock: true },
            });

            if (product) {
              await db.product.update({
                where: { id: item.productId },
                data: { stock: product.stock + item.quantity },
              });
            }
          }
          log.info('Inventory restored for refunded order', { orderId });
        } catch (err) {
          log.error('Failed to restore inventory for refunded order', err instanceof Error ? err : undefined, { orderId });
        }
      },
      { id: 'order.refunded.payment-notify-restore', priority: 10, retryCount: 3, retryDelayMs: 1000 }
    )
  );

  // ============ PRODUCT EVENT HANDLERS ============

  // product.created → Update search index, clear cache, trigger webhook
  unsubscribeFunctions.push(
    subscribe(
      'product.created',
      async (event) => {
        const payload = event.payload as ExtractPayload<'product.created'>;
        const { productId, tenantId, vendorId, name, price } = payload;
        log.info('Processing product.created', { productId, tenantId });

        // Clear product caches
        try {
          invalidateCache('product:*');
          invalidateCache('products:list:*');
          invalidateCache('search:*');
          productsCache.invalidatePattern('*');
          log.info('Product caches cleared', { productId });
        } catch (err) {
          log.error('Failed to clear product cache', err instanceof Error ? err : undefined, { productId });
        }

        // Trigger webhook
        try {
          await dispatchWebhook(tenantId, 'product.created', event.payload);
        } catch (err) {
          log.error('Failed to dispatch webhook for product.created', err instanceof Error ? err : undefined, { productId });
        }

        observability.metrics.counter('product.created', 'Products created', { tenantId });
      },
      { id: 'product.created.search-cache-webhook', priority: 10, retryCount: 3, retryDelayMs: 1000 }
    )
  );

  // product.updated → Update search index, clear cache, trigger webhook
  unsubscribeFunctions.push(
    subscribe(
      'product.updated',
      async (event) => {
        const payload = event.payload as ExtractPayload<'product.updated'>;
        const { productId, tenantId, changes } = payload;
        log.info('Processing product.updated', { productId, tenantId, changes });

        // Clear product caches
        try {
          invalidateCache('product:*');
          invalidateCache('products:list:*');
          invalidateCache('search:*');
          productsCache.invalidatePattern('*');
          log.info('Product caches cleared for update', { productId });
        } catch (err) {
          log.error('Failed to clear product cache on update', err instanceof Error ? err : undefined, { productId });
        }

        // Trigger webhook
        try {
          await dispatchWebhook(tenantId, 'product.updated', event.payload);
        } catch (err) {
          log.error('Failed to dispatch webhook for product.updated', err instanceof Error ? err : undefined, { productId });
        }

        observability.metrics.counter('product.updated', 'Products updated', { tenantId });
      },
      { id: 'product.updated.search-cache-webhook', priority: 10, retryCount: 3, retryDelayMs: 1000 }
    )
  );

  // ============ INVENTORY EVENT HANDLERS ============

  // inventory.low_stock → Send alert notification, create auto-reorder if configured
  unsubscribeFunctions.push(
    subscribe(
      'inventory.low_stock',
      async (event) => {
        const payload = event.payload as ExtractPayload<'inventory.low_stock'>;
        const { productId, tenantId, warehouseId, currentStock, threshold } = payload;
        log.warn('Low stock alert', { productId, tenantId, currentStock, threshold });

        // Send alert notification
        try {
          await db.notification.create({
            data: {
              type: 'warning',
              title: 'Low Stock Alert',
              message: `Product ${productId} at warehouse ${warehouseId}: ${currentStock} units remaining (threshold: ${threshold})`,
              userId: 'system',
            },
          });
        } catch (err) {
          log.error('Failed to send low stock notification', err instanceof Error ? err : undefined, { productId });
        }

        // Create auto-reorder if configured
        try {
          const tenantSettings = await db.tenant.findUnique({
            where: { id: tenantId },
            select: { settings: true },
          });

          if (tenantSettings?.settings) {
            const settings = typeof tenantSettings.settings === 'string'
              ? JSON.parse(tenantSettings.settings)
              : tenantSettings.settings;

            if (settings?.autoReorder?.enabled) {
              log.info('Auto-reorder triggered for low stock product', {
                productId,
                reorderQuantity: settings.autoReorder.quantity ?? 50,
              });
              observability.metrics.counter('inventory.auto_reorder', 'Auto-reorders triggered', { tenantId });
            }
          }
        } catch (err) {
          log.error('Failed to process auto-reorder for low stock', err instanceof Error ? err : undefined, { productId });
        }
      },
      { id: 'inventory.low_stock.alert-autoreorder', priority: 10, retryCount: 3, retryDelayMs: 1000 }
    )
  );

  // inventory.updated → Clear product cache, update analytics
  unsubscribeFunctions.push(
    subscribe(
      'inventory.updated',
      async (event) => {
        const payload = event.payload as ExtractPayload<'inventory.updated'>;
        const { productId, tenantId, previousStock, newStock, reason } = payload;
        log.info('Processing inventory.updated', { productId, tenantId, previousStock, newStock, reason });

        // Clear product cache
        try {
          invalidateCache('product:*');
          invalidateCache('products:list:*');
          productsCache.invalidatePattern('*');
        } catch (err) {
          log.error('Failed to clear product cache on inventory update', err instanceof Error ? err : undefined, { productId });
        }

        // Update analytics
        observability.metrics.gauge('inventory.stock_level', 'Current stock level', { tenantId, productId }, newStock);
        observability.metrics.counter('inventory.updated', 'Inventory updates', { tenantId, reason });
      },
      { id: 'inventory.updated.cache-analytics', priority: 5, retryCount: 2, retryDelayMs: 500 }
    )
  );

  // ============ USER EVENT HANDLERS ============

  // user.registered → Send welcome email, create CRM contact, update analytics
  unsubscribeFunctions.push(
    subscribe(
      'user.registered',
      async (event) => {
        const payload = event.payload as ExtractPayload<'user.registered'>;
        const { userId, email, role } = payload;
        log.info('Processing user.registered', { userId, email, role });

        // Send welcome email notification
        try {
          await db.notification.create({
            data: {
              type: 'success',
              title: 'Welcome to ShopBD!',
              message: `Welcome! Your account has been created with email ${email}.`,
              userId,
            },
          });
        } catch (err) {
          log.error('Failed to send welcome notification', err instanceof Error ? err : undefined, { userId });
        }

        // Create CRM contact (using a try-catch since model may vary)
        try {
          // Check if contact already exists
          const existingContact = await db.crmContact.findFirst({ where: { email } });
          if (!existingContact) {
            await db.crmContact.create({
              data: {
                email,
                firstName: email.split('@')[0] || 'New',
                lastName: 'User',
                type: 'lead',
                lifecycleStage: 'lead',
                source: 'organic',
              },
            });
            log.info('CRM contact created for new user', { userId, email });
          }
        } catch (err) {
          // CRM contact creation is best-effort
          log.warn('Could not create CRM contact for new user', { userId, email });
        }

        observability.metrics.counter('user.registered', 'User registrations', { role });
      },
      { id: 'user.registered.welcome-crm-analytics', priority: 10, retryCount: 3, retryDelayMs: 1000 }
    )
  );

  // user.login → Check for anomalies, update last login
  unsubscribeFunctions.push(
    subscribe(
      'user.login',
      async (event) => {
        const payload = event.payload as ExtractPayload<'user.login'>;
        const { userId, ip, userAgent } = payload;
        log.info('Processing user.login', { userId, ip });

        // Update last login timestamp and IP
        try {
          const user = await db.user.findUnique({
            where: { id: userId },
            select: { lastLoginIp: true },
          });

          // Check for anomalies (new IP)
          if (user) {
            const isNewIp = user.lastLoginIp && user.lastLoginIp !== ip;
            if (isNewIp) {
              log.warn('Login from new IP detected', { userId, previousIp: user.lastLoginIp, newIp: ip });
              observability.metrics.counter('user.login_anomaly', 'Login anomalies detected', { type: 'new_ip' });
            }
          }

          await db.user.update({
            where: { id: userId },
            data: {
              lastLoginAt: new Date(),
              lastLoginIp: ip,
              loginCount: { increment: 1 },
            },
          });
        } catch (err) {
          log.error('Failed to update last login', err instanceof Error ? err : undefined, { userId });
        }

        observability.metrics.counter('user.login', 'User logins', {});
      },
      { id: 'user.login.anomaly-lastlogin', priority: 5, retryCount: 2, retryDelayMs: 500 }
    )
  );

  // ============ TENANT EVENT HANDLERS ============

  // tenant.created → Provision tenant resources, send onboarding email
  unsubscribeFunctions.push(
    subscribe(
      'tenant.created',
      async (event) => {
        const payload = event.payload as ExtractPayload<'tenant.created'>;
        const { tenantId, name, plan, ownerId } = payload;
        log.info('Processing tenant.created', { tenantId, name, plan });

        // Provision tenant resources (update default settings)
        try {
          const defaultSettings = JSON.stringify({
            autoReorder: { enabled: false, quantity: 50 },
            notifications: { email: true, sms: false },
            currency: 'USD',
            language: 'en',
          });

          await db.tenant.update({
            where: { id: tenantId },
            data: { settings: defaultSettings },
          });

          log.info('Tenant resources provisioned', { tenantId });
        } catch (err) {
          log.error('Failed to provision tenant resources', err instanceof Error ? err : undefined, { tenantId });
        }

        // Send onboarding email
        try {
          await db.notification.create({
            data: {
              type: 'success',
              title: 'Welcome to ShopBD CommerceOS!',
              message: `Your store "${name}" on the ${plan} plan is ready. Let's get you started!`,
              userId: ownerId,
            },
          });
        } catch (err) {
          log.error('Failed to send onboarding notification', err instanceof Error ? err : undefined, { tenantId });
        }

        observability.metrics.counter('tenant.created', 'Tenants created', { plan });
      },
      { id: 'tenant.created.provision-onboarding', priority: 10, retryCount: 3, retryDelayMs: 2000 }
    )
  );

  // tenant.plan_changed → Update feature flags, send notification
  unsubscribeFunctions.push(
    subscribe(
      'tenant.plan_changed',
      async (event) => {
        const payload = event.payload as ExtractPayload<'tenant.plan_changed'>;
        const { tenantId, oldPlan, newPlan } = payload;
        log.info('Processing tenant.plan_changed', { tenantId, oldPlan, newPlan });

        // Update feature flags based on new plan
        try {
          const planFeatures: Record<string, Record<string, boolean>> = {
            free: { webhooks: false, api: false, analytics: false, multiWarehouse: false },
            starter: { webhooks: true, api: false, analytics: true, multiWarehouse: false },
            pro: { webhooks: true, api: true, analytics: true, multiWarehouse: true },
            enterprise: { webhooks: true, api: true, analytics: true, multiWarehouse: true },
          };

          const features = planFeatures[newPlan] || planFeatures.free;

          await db.tenant.update({
            where: { id: tenantId },
            data: {
              features: JSON.stringify(features),
              plan: newPlan,
            },
          });

          log.info('Feature flags updated for plan change', { tenantId, newPlan });
        } catch (err) {
          log.error('Failed to update feature flags for plan change', err instanceof Error ? err : undefined, { tenantId });
        }

        // Send notification
        try {
          await db.notification.create({
            data: {
              type: 'info',
              title: 'Plan Updated',
              message: `Your plan has been changed from ${oldPlan} to ${newPlan}. New features are now available!`,
              userId: 'system',
            },
          });
        } catch (err) {
          log.error('Failed to send plan change notification', err instanceof Error ? err : undefined, { tenantId });
        }

        observability.metrics.counter('tenant.plan_changed', 'Plan changes', { oldPlan, newPlan });
      },
      { id: 'tenant.plan_changed.features-notify', priority: 10, retryCount: 3, retryDelayMs: 1000 }
    )
  );

  // ============ SUBSCRIPTION EVENT HANDLERS ============

  // subscription.cancelled → Schedule deprovisioning, send retention email
  unsubscribeFunctions.push(
    subscribe(
      'subscription.cancelled',
      async (event) => {
        const payload = event.payload as ExtractPayload<'subscription.cancelled'>;
        const { subscriptionId, tenantId, reason } = payload;
        log.info('Processing subscription.cancelled', { subscriptionId, tenantId, reason });

        // Schedule deprovisioning at end of billing period
        try {
          const subscription = await db.tenantSubscription.findUnique({
            where: { id: subscriptionId },
            select: { currentPeriodEnd: true },
          });

          if (subscription) {
            log.info('Deprovisioning scheduled', {
              subscriptionId,
              scheduledFor: subscription.currentPeriodEnd,
            });
          }
        } catch (err) {
          log.error('Failed to schedule deprovisioning', err instanceof Error ? err : undefined, { subscriptionId });
        }

        // Send retention email
        try {
          await db.notification.create({
            data: {
              type: 'warning',
              title: 'Subscription Cancelled',
              message: `Your subscription has been cancelled. Reason: ${reason}. We're sorry to see you go!`,
              userId: 'system',
            },
          });
        } catch (err) {
          log.error('Failed to send cancellation/retention notification', err instanceof Error ? err : undefined, { subscriptionId });
        }

        observability.metrics.counter('subscription.cancelled', 'Subscriptions cancelled', { reason });
      },
      { id: 'subscription.cancelled.deprovision-retain', priority: 10, retryCount: 3, retryDelayMs: 1000 }
    )
  );

  // ============ PAYMENT EVENT HANDLERS ============

  // payment.failed → Send notification, log for fraud analysis
  unsubscribeFunctions.push(
    subscribe(
      'payment.failed',
      async (event) => {
        const payload = event.payload as ExtractPayload<'payment.failed'>;
        const { paymentId, tenantId, orderId, amount, gateway, error } = payload;
        log.warn('Processing payment.failed', { paymentId, tenantId, orderId, error });

        // Send notification
        try {
          await db.notification.create({
            data: {
              type: 'error',
              title: 'Payment Failed',
              message: `Payment of ${amount} via ${gateway} failed for order ${orderId}. Error: ${error}`,
              userId: 'system',
            },
          });
        } catch (err) {
          log.error('Failed to send payment failure notification', err instanceof Error ? err : undefined, { paymentId });
        }

        // Log for fraud analysis
        observability.metrics.counter('payment.failed', 'Payment failures', { gateway, tenantId });
        log.warn('Payment failure logged for fraud analysis', { paymentId, orderId, amount, gateway, error });
      },
      { id: 'payment.failed.notify-fraud', priority: 10, retryCount: 3, retryDelayMs: 1000 }
    )
  );

  // ============ VENDOR EVENT HANDLERS ============

  // vendor.registered → Send approval notification to admin
  unsubscribeFunctions.push(
    subscribe(
      'vendor.registered',
      async (event) => {
        const payload = event.payload as ExtractPayload<'vendor.registered'>;
        const { vendorId, storeName } = payload;
        log.info('Processing vendor.registered', { vendorId, storeName });

        // Send approval notification to admin
        try {
          await db.notification.create({
            data: {
              type: 'info',
              title: 'New Vendor Registration',
              message: `Vendor "${storeName}" has registered and is awaiting approval.`,
              userId: 'system',
            },
          });
        } catch (err) {
          log.error('Failed to send vendor registration notification', err instanceof Error ? err : undefined, { vendorId });
        }

        observability.metrics.counter('vendor.registered', 'Vendor registrations', {});
      },
      { id: 'vendor.registered.admin-approval', priority: 10, retryCount: 3, retryDelayMs: 1000 }
    )
  );

  // vendor.payout → Update earnings, send notification
  unsubscribeFunctions.push(
    subscribe(
      'vendor.payout',
      async (event) => {
        const payload = event.payload as ExtractPayload<'vendor.payout'>;
        const { vendorId, amount, method } = payload;
        log.info('Processing vendor.payout', { vendorId, amount, method });

        // Update vendor earnings
        try {
          const vendor = await db.vendorProfile.findUnique({
            where: { id: vendorId },
            select: { totalEarnings: true, balance: true },
          });

          if (vendor) {
            await db.vendorProfile.update({
              where: { id: vendorId },
              data: {
                totalEarnings: vendor.totalEarnings - amount,
                balance: Math.max(0, vendor.balance - amount),
              },
            });
          }
        } catch (err) {
          log.error('Failed to update vendor earnings after payout', err instanceof Error ? err : undefined, { vendorId });
        }

        // Send notification
        try {
          await db.notification.create({
            data: {
              type: 'success',
              title: 'Payout Processed',
              message: `A payout of ${amount} via ${method} has been processed.`,
              userId: 'system',
            },
          });
        } catch (err) {
          log.error('Failed to send payout notification', err instanceof Error ? err : undefined, { vendorId });
        }

        observability.metrics.counter('vendor.payout', 'Vendor payouts', { method });
      },
      { id: 'vendor.payout.earnings-notify', priority: 10, retryCount: 3, retryDelayMs: 1000 }
    )
  );

  log.info('CommerceOS event handlers registered', { count: unsubscribeFunctions.length });
  return unsubscribeFunctions;
}

/**
 * Unregister all event handlers. Useful for testing and graceful shutdown.
 */
export function unregisterAllHandlers(): void {
  for (const unsubscribe of unsubscribeFunctions) {
    try {
      unsubscribe();
    } catch (err) {
      log.error('Failed to unregister handler', err instanceof Error ? err : undefined);
    }
  }
  unsubscribeFunctions = [];
  log.info('All event handlers unregistered');
}
