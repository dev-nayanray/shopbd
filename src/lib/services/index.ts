// ============ SERVICE LAYER - COMMERCEOS ============
// Domain service classes with strict boundaries, dependency injection, and event integration

import { cache } from '@/lib/cache';
import { db } from '@/lib/db';
import { eventBus, type DomainEvent } from '@/lib/event-bus';
import { observability, createLogger } from '@/lib/observability';

// ============ BASE SERVICE ============

export abstract class BaseService {
  protected serviceName: string;
  protected logger: ReturnType<typeof createLogger>;

  constructor(serviceName: string) {
    this.serviceName = serviceName;
    this.logger = createLogger(serviceName);
  }

  protected async trace<T>(operation: string, fn: () => Promise<T>): Promise<T> {
    return observability.trace(operation, this.serviceName, async () => fn());
  }

  protected emitEvent(event: DomainEvent): void {
    eventBus.publish(event).catch((err) => {
      this.logger.error('Event publish failed', err instanceof Error ? err : new Error(String(err)));
    });
  }

  protected async cached<T>(key: string, factory: () => Promise<T>, ttlMs?: number): Promise<T> {
    return cache.getOrSet(key, factory, ttlMs);
  }

  protected invalidateCache(pattern: string): void {
    cache.invalidatePattern(pattern);
  }
}

// ============ AUTH SERVICE ============

export class AuthService extends BaseService {
  constructor() { super('auth-service'); }

  async validateSession(token: string) {
    return this.trace('validateSession', async () => {
      return this.cached(`session:${token}`, async () => {
        return db.user.findUnique({ where: { id: token }, include: { vendorProfile: true } });
      }, 5 * 60 * 1000);
    });
  }

  async recordLogin(userId: string, ip: string, userAgent: string) {
    return this.trace('recordLogin', async () => {
      await db.securityEvent.create({
        data: { type: 'LOGIN_SUCCESS', userId, ipAddress: ip, userAgent, severity: 'low' } as never,
      });
      this.emitEvent({ type: 'user.login', payload: { userId, ip, userAgent } });
      this.invalidateCache('session:*');
    });
  }
}

// ============ PRODUCT SERVICE ============

export class ProductService extends BaseService {
  constructor() { super('product-service'); }

  async getProduct(slug: string, tenantId?: string) {
    return this.trace('getProduct', async () => {
      return this.cached(`product:${slug}:${tenantId || 'global'}`, async () => {
        return db.product.findUnique({
          where: { slug },
          include: { category: true, brand: true, vendor: { include: { user: { select: { id: true, name: true } } } } },
        });
      }, 5 * 60 * 1000);
    });
  }

  async listProducts(params: { page?: number; limit?: number; categorySlug?: string; search?: string; tenantId?: string; vendorId?: string; minPrice?: number; maxPrice?: number; sortBy?: string; sortOrder?: 'asc' | 'desc' }) {
    return this.trace('listProducts', async () => {
      const { page = 1, limit = 20, categorySlug, search, tenantId, vendorId, minPrice, maxPrice, sortBy = 'createdAt', sortOrder = 'desc' } = params;
      return this.cached(`products:list:${JSON.stringify(params)}`, async () => {
        const where: Record<string, unknown> = { status: 'ACTIVE' };
        if (tenantId) where['tenantId'] = tenantId;
        if (vendorId) where['vendorId'] = vendorId;
        if (categorySlug) where['category'] = { slug: categorySlug };
        if (search) where['OR'] = [{ name: { contains: search } }, { description: { contains: search } }];
        if (minPrice || maxPrice) { const priceFilter: Record<string, number> = {}; if (minPrice) priceFilter['gte'] = minPrice; if (maxPrice) priceFilter['lte'] = maxPrice; where['price'] = priceFilter; }
        const [products, total] = await Promise.all([
          db.product.findMany({ where, include: { category: true, brand: true }, skip: (page - 1) * limit, take: limit, orderBy: { [sortBy]: sortOrder } }),
          db.product.count({ where }),
        ]);
        return { products, total, page, limit, totalPages: Math.ceil(total / limit) };
      }, 2 * 60 * 1000);
    });
  }

  async createProduct(data: Record<string, unknown>, tenantId: string) {
    return this.trace('createProduct', async () => {
      const product = await db.product.create({ data: { ...data, tenantId } as never });
      this.emitEvent({ type: 'product.created', payload: { productId: product.id, tenantId, vendorId: (data.vendorId as string) || '', name: product.name, price: product.price } });
      this.invalidateCache('products:*');
      return product;
    });
  }

  async updateProduct(productId: string, data: Record<string, unknown>, tenantId: string) {
    return this.trace('updateProduct', async () => {
      const product = await db.product.update({ where: { id: productId }, data: data as never });
      this.emitEvent({ type: 'product.updated', payload: { productId, tenantId, changes: Object.keys(data) } });
      this.invalidateCache('product:*'); this.invalidateCache('products:*');
      return product;
    });
  }

  async deleteProduct(productId: string, tenantId: string) {
    return this.trace('deleteProduct', async () => {
      await db.product.delete({ where: { id: productId } });
      this.emitEvent({ type: 'product.deleted', payload: { productId, tenantId } });
      this.invalidateCache('product:*'); this.invalidateCache('products:*');
    });
  }
}

// ============ ORDER SERVICE ============

export class OrderService extends BaseService {
  constructor() { super('order-service'); }

  async getOrder(orderId: string) {
    return this.trace('getOrder', async () => {
      return this.cached(`order:${orderId}`, async () => {
        return db.order.findUnique({ where: { id: orderId }, include: { items: { include: { product: true } } } });
      }, 60 * 1000);
    });
  }

  async listOrders(params: { page?: number; limit?: number; status?: string; tenantId?: string; customerId?: string }) {
    return this.trace('listOrders', async () => {
      const { page = 1, limit = 20, status, tenantId, customerId } = params;
      const where: Record<string, unknown> = {};
      if (tenantId) where['tenantId'] = tenantId;
      if (status) where['status'] = status;
      if (customerId) where['userId'] = customerId;
      const [orders, total] = await Promise.all([
        db.order.findMany({ where, include: { items: true }, skip: (page - 1) * limit, take: limit, orderBy: { createdAt: 'desc' } }),
        db.order.count({ where }),
      ]);
      return { orders, total, page, limit, totalPages: Math.ceil(total / limit) };
    });
  }

  async createOrder(data: Record<string, unknown>, tenantId: string) {
    return this.trace('createOrder', async () => {
      const order = await db.order.create({ data: { ...data, tenantId } as never });
      this.emitEvent({
        type: 'order.created',
        payload: { orderId: order.id, tenantId, customerId: order.userId || '', total: (order as Record<string, unknown>).total as number || 0, currency: 'BDT' },
      });
      this.invalidateCache('orders:*'); this.invalidateCache('inventory:*');
      return order;
    });
  }

  async updateOrderStatus(orderId: string, status: string, tenantId: string, meta?: Record<string, unknown>) {
    return this.trace('updateOrderStatus', async () => {
      const order = await db.order.update({ where: { id: orderId }, data: { status } as never });
      const eventTypeMap: Record<string, DomainEvent['type']> = { 'PAID': 'order.paid', 'SHIPPED': 'order.shipped', 'DELIVERED': 'order.delivered', 'CANCELLED': 'order.cancelled', 'REFUNDED': 'order.refunded' };
      const eventType = eventTypeMap[status];
      if (eventType) {
        this.emitEvent({ type: eventType, payload: { orderId, tenantId, amount: (order as Record<string, unknown>).total as number || 0, paymentMethod: (meta?.paymentMethod as string) || '', transactionId: (meta?.transactionId as string) || '', trackingNumber: (meta?.trackingNumber as string) || '', carrier: (meta?.carrier as string) || '', reason: (meta?.reason as string) || '' } } as DomainEvent);
      }
      this.invalidateCache(`order:${orderId}`); this.invalidateCache('orders:*');
      return order;
    });
  }
}

// ============ PAYMENT SERVICE ============

export class PaymentService extends BaseService {
  constructor() { super('payment-service'); }

  async processPayment(orderId: string, tenantId: string, amount: number, gateway: string, paymentData: Record<string, unknown>) {
    return this.trace('processPayment', async () => {
      const payment = await db.paymentTransaction.create({ data: { orderId, amount, gateway, status: 'PENDING', ...paymentData } as never });
      this.emitEvent({ type: 'payment.received', payload: { paymentId: payment.id, tenantId, orderId, amount, gateway } });
      return payment;
    });
  }

  async markPaymentFailed(paymentId: string, tenantId: string, orderId: string, amount: number, gateway: string, error: string) {
    return this.trace('markPaymentFailed', async () => {
      await db.paymentTransaction.update({ where: { id: paymentId }, data: { status: 'FAILED' } as never });
      this.emitEvent({ type: 'payment.failed', payload: { paymentId, tenantId, orderId, amount, gateway, error } });
    });
  }

  async processRefund(paymentId: string, tenantId: string, orderId: string, amount: number) {
    return this.trace('processRefund', async () => {
      await db.paymentTransaction.update({ where: { id: paymentId }, data: { status: 'REFUNDED' } as never });
      this.emitEvent({ type: 'payment.refunded', payload: { paymentId, tenantId, orderId, amount } });
    });
  }
}

// ============ INVENTORY SERVICE ============

export class InventoryService extends BaseService {
  constructor() { super('inventory-service'); }

  async checkAndAlertLowStock(productId: string, tenantId: string, warehouseId: string, currentStock: number, threshold: number) {
    if (currentStock <= threshold) {
      this.emitEvent({ type: 'inventory.low_stock', payload: { productId, tenantId, warehouseId, currentStock, threshold } });
    }
  }

  async updateStock(productId: string, tenantId: string, warehouseId: string, previousStock: number, newStock: number, reason: string) {
    return this.trace('updateStock', async () => {
      this.emitEvent({ type: 'inventory.updated', payload: { productId, tenantId, warehouseId, previousStock, newStock, reason } });
      this.invalidateCache('product:*'); this.invalidateCache('inventory:*');
      await this.checkAndAlertLowStock(productId, tenantId, warehouseId, newStock, 10);
    });
  }

  async transferStock(transferId: string, tenantId: string, fromWarehouse: string, toWarehouse: string, productId: string, quantity: number) {
    return this.trace('transferStock', async () => {
      this.emitEvent({ type: 'inventory.stock_transfer', payload: { transferId, tenantId, fromWarehouse, toWarehouse, productId, quantity } });
      this.invalidateCache('inventory:*');
    });
  }
}

// ============ TENANT SERVICE ============

export class TenantService extends BaseService {
  constructor() { super('tenant-service'); }

  async createTenant(data: { name: string; plan: string; ownerId: string }) {
    return this.trace('createTenant', async () => {
      const tenant = await db.tenant.create({ data: { name: data.name, slug: data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'), domain: `${data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.shopbd.com`, plan: data.plan, ownerId: data.ownerId, status: 'ACTIVE', settings: {} } as never });
      this.emitEvent({ type: 'tenant.created', payload: { tenantId: tenant.id, name: data.name, plan: data.plan, ownerId: data.ownerId } });
      return tenant;
    });
  }

  async suspendTenant(tenantId: string, reason: string) {
    return this.trace('suspendTenant', async () => {
      await db.tenant.update({ where: { id: tenantId }, data: { status: 'SUSPENDED' } as never });
      this.emitEvent({ type: 'tenant.suspended', payload: { tenantId, reason } });
      this.invalidateCache('tenant:*');
    });
  }

  async changePlan(tenantId: string, oldPlan: string, newPlan: string) {
    return this.trace('changePlan', async () => {
      await db.tenant.update({ where: { id: tenantId }, data: { plan: newPlan } as never });
      this.emitEvent({ type: 'tenant.plan_changed', payload: { tenantId, oldPlan, newPlan } });
      this.invalidateCache('tenant:*');
    });
  }
}

// ============ SUBSCRIPTION SERVICE ============

export class SubscriptionService extends BaseService {
  constructor() { super('subscription-service'); }

  async createSubscription(tenantId: string, planId: string) {
    return this.trace('createSubscription', async () => {
      const subscription = await db.tenantSubscription.create({ data: { tenantId, planId, status: 'ACTIVE', currentPeriodStart: new Date(), currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) } as never });
      this.emitEvent({ type: 'subscription.created', payload: { subscriptionId: subscription.id, tenantId, planId } });
      return subscription;
    });
  }

  async renewSubscription(subscriptionId: string, tenantId: string) {
    return this.trace('renewSubscription', async () => {
      await db.tenantSubscription.update({ where: { id: subscriptionId }, data: { currentPeriodStart: new Date(), currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) } as never });
      this.emitEvent({ type: 'subscription.renewed', payload: { subscriptionId, tenantId } });
    });
  }

  async cancelSubscription(subscriptionId: string, tenantId: string, reason: string) {
    return this.trace('cancelSubscription', async () => {
      await db.tenantSubscription.update({ where: { id: subscriptionId }, data: { status: 'CANCELLED', cancelledAt: new Date() } as never });
      this.emitEvent({ type: 'subscription.cancelled', payload: { subscriptionId, tenantId, reason } });
    });
  }
}

// ============ VENDOR SERVICE ============

export class VendorService extends BaseService {
  constructor() { super('vendor-service'); }

  async registerVendor(userId: string, storeName: string) {
    return this.trace('registerVendor', async () => {
      const vendor = await db.vendorProfile.create({ data: { userId, storeName, storeSlug: storeName.toLowerCase().replace(/[^a-z0-9]+/g, '-'), status: 'PENDING', commission: 10 } as never });
      this.emitEvent({ type: 'vendor.registered', payload: { vendorId: vendor.id, storeName } });
      return vendor;
    });
  }

  async approveVendor(vendorId: string) {
    return this.trace('approveVendor', async () => {
      await db.vendorProfile.update({ where: { id: vendorId }, data: { status: 'APPROVED', verifiedAt: new Date() } as never });
      this.emitEvent({ type: 'vendor.approved', payload: { vendorId } });
    });
  }

  async processPayout(vendorId: string, amount: number, method: string) {
    return this.trace('processPayout', async () => {
      this.emitEvent({ type: 'vendor.payout', payload: { vendorId, amount, method } });
    });
  }
}

// ============ NOTIFICATION SERVICE ============

export class NotificationService extends BaseService {
  constructor() { super('notification-service'); }

  async sendNotification(userId: string, title: string, message: string, type: string) {
    return this.trace('sendNotification', async () => {
      this.logger.info('Notification sent', { userId, title, type });
      observability.metrics.counter('notifications.sent', 'Notifications sent', { type });
    });
  }

  async sendWebhook(tenantId: string, url: string, event: string, payload: Record<string, unknown>) {
    return this.trace('sendWebhook', async () => {
      try {
        const response = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-ShopBD-Event': event }, body: JSON.stringify(payload), signal: AbortSignal.timeout(10000) });
        this.emitEvent({ type: 'webhook.dispatched', payload: { webhookId: `wh-${Date.now()}`, tenantId, url, event, statusCode: response.status } });
        observability.metrics.counter('webhooks.sent', 'Webhooks sent', { event, status: String(response.status) });
      } catch (error) {
        this.emitEvent({ type: 'webhook.failed', payload: { webhookId: `wh-${Date.now()}`, tenantId, url, event, error: error instanceof Error ? error.message : String(error) } });
      }
    });
  }
}

// ============ ANALYTICS SERVICE ============

export class AnalyticsService extends BaseService {
  constructor() { super('analytics-service'); }

  async trackEvent(tenantId: string, eventType: string, data: Record<string, unknown>, userId?: string) {
    return this.trace('trackEvent', async () => {
      await db.eventStream.create({ data: { tenantId, eventType, userId, payload: data, timestamp: new Date() } as never });
      observability.metrics.counter('analytics.events', 'Analytics events tracked', { type: eventType, tenant: tenantId.slice(0, 8) });
    });
  }

  async getMetrics(tenantId: string, metricType: string, period: string) {
    return this.trace('getMetrics', async () => {
      return this.cached(`analytics:${tenantId}:${metricType}:${period}`, async () => {
        const periodDays = period === '7d' ? 7 : period === '30d' ? 30 : period === '90d' ? 90 : 365;
        const since = new Date(Date.now() - periodDays * 24 * 60 * 60 * 1000);
        return db.eventStream.findMany({ where: { tenantId, eventType: metricType, timestamp: { gte: since } }, orderBy: { timestamp: 'desc' }, take: 1000 });
      }, 5 * 60 * 1000);
    });
  }
}

// ============ SERVICE REGISTRY ============

export const services = {
  auth: new AuthService(),
  product: new ProductService(),
  order: new OrderService(),
  payment: new PaymentService(),
  inventory: new InventoryService(),
  tenant: new TenantService(),
  subscription: new SubscriptionService(),
  vendor: new VendorService(),
  notification: new NotificationService(),
  analytics: new AnalyticsService(),
} as const;

export type ServiceRegistry = typeof services;
