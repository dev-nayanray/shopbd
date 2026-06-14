// ============ EVENT-DRIVEN ARCHITECTURE - COMMERCEOS EVENT BUS ============
// Production-grade event bus with typed events, replay, dead-letter queue, and metrics

// ============ EVENT TYPES ============

export type DomainEvent =
  // Order Events
  | { type: 'order.created'; payload: { orderId: string; tenantId: string; customerId: string; total: number; currency: string }; metadata?: Record<string, unknown> }
  | { type: 'order.paid'; payload: { orderId: string; tenantId: string; amount: number; paymentMethod: string; transactionId: string }; metadata?: Record<string, unknown> }
  | { type: 'order.shipped'; payload: { orderId: string; tenantId: string; trackingNumber: string; carrier: string }; metadata?: Record<string, unknown> }
  | { type: 'order.delivered'; payload: { orderId: string; tenantId: string }; metadata?: Record<string, unknown> }
  | { type: 'order.cancelled'; payload: { orderId: string; tenantId: string; reason: string }; metadata?: Record<string, unknown> }
  | { type: 'order.refunded'; payload: { orderId: string; tenantId: string; amount: number; reason: string }; metadata?: Record<string, unknown> }
  // Product Events
  | { type: 'product.created'; payload: { productId: string; tenantId: string; vendorId: string; name: string; price: number }; metadata?: Record<string, unknown> }
  | { type: 'product.updated'; payload: { productId: string; tenantId: string; changes: string[] }; metadata?: Record<string, unknown> }
  | { type: 'product.deleted'; payload: { productId: string; tenantId: string }; metadata?: Record<string, unknown> }
  | { type: 'product.published'; payload: { productId: string; tenantId: string }; metadata?: Record<string, unknown> }
  // Inventory Events
  | { type: 'inventory.low_stock'; payload: { productId: string; tenantId: string; warehouseId: string; currentStock: number; threshold: number }; metadata?: Record<string, unknown> }
  | { type: 'inventory.updated'; payload: { productId: string; tenantId: string; warehouseId: string; previousStock: number; newStock: number; reason: string }; metadata?: Record<string, unknown> }
  | { type: 'inventory.stock_transfer'; payload: { transferId: string; tenantId: string; fromWarehouse: string; toWarehouse: string; productId: string; quantity: number }; metadata?: Record<string, unknown> }
  // User Events
  | { type: 'user.registered'; payload: { userId: string; email: string; role: string }; metadata?: Record<string, unknown> }
  | { type: 'user.login'; payload: { userId: string; ip: string; userAgent: string }; metadata?: Record<string, unknown> }
  | { type: 'user.password_reset'; payload: { userId: string; email: string }; metadata?: Record<string, unknown> }
  | { type: 'user.2fa_enabled'; payload: { userId: string }; metadata?: Record<string, unknown> }
  // Tenant Events
  | { type: 'tenant.created'; payload: { tenantId: string; name: string; plan: string; ownerId: string }; metadata?: Record<string, unknown> }
  | { type: 'tenant.suspended'; payload: { tenantId: string; reason: string }; metadata?: Record<string, unknown> }
  | { type: 'tenant.plan_changed'; payload: { tenantId: string; oldPlan: string; newPlan: string }; metadata?: Record<string, unknown> }
  // Payment Events
  | { type: 'payment.received'; payload: { paymentId: string; tenantId: string; orderId: string; amount: number; gateway: string }; metadata?: Record<string, unknown> }
  | { type: 'payment.failed'; payload: { paymentId: string; tenantId: string; orderId: string; amount: number; gateway: string; error: string }; metadata?: Record<string, unknown> }
  | { type: 'payment.refunded'; payload: { paymentId: string; tenantId: string; orderId: string; amount: number }; metadata?: Record<string, unknown> }
  // Subscription Events
  | { type: 'subscription.created'; payload: { subscriptionId: string; tenantId: string; planId: string }; metadata?: Record<string, unknown> }
  | { type: 'subscription.renewed'; payload: { subscriptionId: string; tenantId: string }; metadata?: Record<string, unknown> }
  | { type: 'subscription.cancelled'; payload: { subscriptionId: string; tenantId: string; reason: string }; metadata?: Record<string, unknown> }
  | { type: 'subscription.expired'; payload: { subscriptionId: string; tenantId: string }; metadata?: Record<string, unknown> }
  // Vendor Events
  | { type: 'vendor.registered'; payload: { vendorId: string; storeName: string }; metadata?: Record<string, unknown> }
  | { type: 'vendor.approved'; payload: { vendorId: string }; metadata?: Record<string, unknown> }
  | { type: 'vendor.payout'; payload: { vendorId: string; amount: number; method: string }; metadata?: Record<string, unknown> }
  // Webhook Events
  | { type: 'webhook.dispatched'; payload: { webhookId: string; tenantId: string; url: string; event: string; statusCode: number }; metadata?: Record<string, unknown> }
  | { type: 'webhook.failed'; payload: { webhookId: string; tenantId: string; url: string; event: string; error: string }; metadata?: Record<string, unknown> }
  // CRM Events
  | { type: 'crm.lead_created'; payload: { leadId: string; tenantId: string; source: string; score: number }; metadata?: Record<string, unknown> }
  | { type: 'crm.deal_won'; payload: { dealId: string; tenantId: string; amount: number }; metadata?: Record<string, unknown> }
  // System Events
  | { type: 'system.error'; payload: { service: string; error: string; stack?: string }; metadata?: Record<string, unknown> }
  | { type: 'system.health_check'; payload: { service: string; status: string; latencyMs: number }; metadata?: Record<string, unknown> };

// ============ EVENT HANDLER TYPES ============

export type EventHandler<T extends DomainEvent = DomainEvent> = (event: T) => Promise<void> | void;

interface HandlerRegistration {
  id: string;
  eventType: string;
  handler: EventHandler;
  priority: number;
  retryCount: number;
  retryDelayMs: number;
}

interface StoredEvent {
  id: string;
  event: DomainEvent;
  timestamp: number;
  processed: boolean;
  handlerId?: string;
  error?: string;
  retryCount: number;
}

interface DeadLetterEntry {
  id: string;
  event: DomainEvent;
  handlerId: string;
  error: string;
  timestamp: number;
  retryCount: number;
}

interface EventBusMetrics {
  totalPublished: number;
  totalProcessed: number;
  totalFailed: number;
  totalRetries: number;
  deadLetterCount: number;
  handlerCounts: Record<string, number>;
  eventTypeCounts: Record<string, number>;
  averageProcessingTimeMs: Record<string, number>;
}

// ============ EVENT BUS IMPLEMENTATION ============

class EventBus {
  private handlers: Map<string, HandlerRegistration[]> = new Map();
  private eventStore: StoredEvent[] = [];
  private deadLetterQueue: DeadLetterEntry[] = [];
  private metrics: EventBusMetrics = {
    totalPublished: 0,
    totalProcessed: 0,
    totalFailed: 0,
    totalRetries: 0,
    deadLetterCount: 0,
    handlerCounts: {},
    eventTypeCounts: {},
    averageProcessingTimeMs: {},
  };
  private maxEventStoreSize = 10000;
  private maxDeadLetterSize = 1000;
  private globalMiddleware: Array<(event: DomainEvent) => DomainEvent | null> = [];

  // ============ SUBSCRIBE ============

  subscribe<T extends DomainEvent>(
    eventType: T['type'],
    handler: EventHandler<T>,
    options: {
      id?: string;
      priority?: number;
      retryCount?: number;
      retryDelayMs?: number;
    } = {}
  ): () => void {
    const registration: HandlerRegistration = {
      id: options.id || `${eventType}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      eventType,
      handler: handler as EventHandler,
      priority: options.priority ?? 0,
      retryCount: options.retryCount ?? 3,
      retryDelayMs: options.retryDelayMs ?? 1000,
    };

    const handlers = this.handlers.get(eventType) || [];
    handlers.push(registration);
    handlers.sort((a, b) => b.priority - a.priority); // Higher priority first
    this.handlers.set(eventType, handlers);

    this.metrics.handlerCounts[eventType] = handlers.length;

    // Return unsubscribe function
    return () => {
      const current = this.handlers.get(eventType) || [];
      this.handlers.set(
        eventType,
        current.filter((h) => h.id !== registration.id)
      );
      this.metrics.handlerCounts[eventType] = (this.metrics.handlerCounts[eventType] || 1) - 1;
    };
  }

  // ============ PUBLISH ============

  async publish(event: DomainEvent): Promise<void> {
    // Run through middleware
    let processedEvent: DomainEvent | null = event;
    for (const middleware of this.globalMiddleware) {
      processedEvent = middleware(processedEvent);
      if (processedEvent === null) return; // Event filtered out
    }

    const storedEvent: StoredEvent = {
      id: `${event.type}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      event: processedEvent,
      timestamp: Date.now(),
      processed: false,
      retryCount: 0,
    };

    // Store event for replay
    this.storeEvent(storedEvent);

    // Update metrics
    this.metrics.totalPublished++;
    this.metrics.eventTypeCounts[event.type] = (this.metrics.eventTypeCounts[event.type] || 0) + 1;

    // Get handlers for this event type
    const handlers = this.handlers.get(event.type) || [];

    if (handlers.length === 0) {
      storedEvent.processed = true;
      return;
    }

    // Execute all handlers in parallel with retry logic
    const results = await Promise.allSettled(
      handlers.map((handler) => this.executeWithRetry(handler, storedEvent))
    );

    // Check results
    const hasFailures = results.some((r) => r.status === 'rejected');
    storedEvent.processed = !hasFailures;

    if (hasFailures) {
      this.metrics.totalFailed++;
    } else {
      this.metrics.totalProcessed++;
    }
  }

  // ============ EXECUTE WITH RETRY ============

  private async executeWithRetry(handler: HandlerRegistration, storedEvent: StoredEvent): Promise<void> {
    let lastError: Error | null = null;

    for (let attempt = 0; attempt <= handler.retryCount; attempt++) {
      try {
        const startTime = Date.now();
        await handler.handler(storedEvent.event);
        const processingTime = Date.now() - startTime;

        // Update average processing time
        const currentAvg = this.metrics.averageProcessingTimeMs[handler.eventType] || 0;
        const currentCount = this.metrics.eventTypeCounts[handler.eventType] || 1;
        this.metrics.averageProcessingTimeMs[handler.eventType] =
          Math.round((currentAvg * (currentCount - 1) + processingTime) / currentCount);

        return; // Success
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));

        if (attempt < handler.retryCount) {
          this.metrics.totalRetries++;
          const delay = handler.retryDelayMs * Math.pow(2, attempt); // Exponential backoff
          await new Promise((resolve) => setTimeout(resolve, delay));
        }
      }
    }

    // All retries failed - send to dead letter queue
    if (lastError) {
      this.sendToDeadLetter(storedEvent, handler.id, lastError.message);
    }

    throw lastError || new Error('Handler failed with unknown error');
  }

  // ============ DEAD LETTER QUEUE ============

  private sendToDeadLetter(storedEvent: StoredEvent, handlerId: string, error: string): void {
    const entry: DeadLetterEntry = {
      id: `dlq-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      event: storedEvent.event,
      handlerId,
      error,
      timestamp: Date.now(),
      retryCount: storedEvent.retryCount,
    };

    this.deadLetterQueue.push(entry);
    this.metrics.deadLetterCount = this.deadLetterQueue.length;

    // Trim dead letter queue if too large
    if (this.deadLetterQueue.length > this.maxDeadLetterSize) {
      this.deadLetterQueue = this.deadLetterQueue.slice(-this.maxDeadLetterSize);
    }
  }

  // ============ EVENT STORE ============

  private storeEvent(event: StoredEvent): void {
    this.eventStore.push(event);
    if (this.eventStore.length > this.maxEventStoreSize) {
      this.eventStore = this.eventStore.slice(-this.maxEventStoreSize);
    }
  }

  // ============ EVENT REPLAY ============

  async replayEvents(
    eventType?: string,
    fromTimestamp?: number,
    toTimestamp?: number,
    handlerFilter?: string
  ): Promise<number> {
    let events = this.eventStore;

    if (eventType) {
      events = events.filter((e) => e.event.type === eventType);
    }
    if (fromTimestamp) {
      events = events.filter((e) => e.timestamp >= fromTimestamp);
    }
    if (toTimestamp) {
      events = events.filter((e) => e.timestamp <= toTimestamp);
    }

    let replayCount = 0;

    for (const storedEvent of events) {
      const handlers = this.handlers.get(storedEvent.event.type) || [];
      const filteredHandlers = handlerFilter
        ? handlers.filter((h) => h.id === handlerFilter)
        : handlers;

      for (const handler of filteredHandlers) {
        try {
          await handler.handler(storedEvent.event);
          replayCount++;
        } catch (error) {
          // Log but continue replay
          console.error(`[EventBus] Replay failed for ${storedEvent.id}:`, error);
        }
      }
    }

    return replayCount;
  }

  // ============ RETRY DEAD LETTER ============

  async retryDeadLetter(entryId?: string): Promise<number> {
    const entries = entryId
      ? this.deadLetterQueue.filter((e) => e.id === entryId)
      : this.deadLetterQueue;

    let retryCount = 0;

    for (const entry of entries) {
      const handlers = this.handlers.get(entry.event.type) || [];
      const handler = handlers.find((h) => h.id === entry.handlerId);

      if (handler) {
        try {
          await handler.handler(entry.event);
          // Remove from dead letter queue on success
          this.deadLetterQueue = this.deadLetterQueue.filter((e) => e.id !== entry.id);
          retryCount++;
        } catch (error) {
          // Update error message
          entry.error = error instanceof Error ? error.message : String(error);
          entry.retryCount++;
        }
      }
    }

    this.metrics.deadLetterCount = this.deadLetterQueue.length;
    return retryCount;
  }

  // ============ MIDDLEWARE ============

  use(middleware: (event: DomainEvent) => DomainEvent | null): void {
    this.globalMiddleware.push(middleware);
  }

  // ============ GETTERS ============

  getMetrics(): EventBusMetrics {
    return { ...this.metrics };
  }

  getDeadLetterQueue(): DeadLetterEntry[] {
    return [...this.deadLetterQueue];
  }

  getEventStore(options?: {
    eventType?: string;
    fromTimestamp?: number;
    toTimestamp?: number;
    limit?: number;
    offset?: number;
  }): StoredEvent[] {
    let events = [...this.eventStore];

    if (options?.eventType) {
      events = events.filter((e) => e.event.type === options.eventType);
    }
    if (options?.fromTimestamp) {
      events = events.filter((e) => e.timestamp >= options.fromTimestamp!);
    }
    if (options?.toTimestamp) {
      events = events.filter((e) => e.timestamp <= options.toTimestamp!);
    }

    const offset = options?.offset ?? 0;
    const limit = options?.limit ?? 100;

    return events.slice(offset, offset + limit);
  }

  getHandlerCount(eventType?: string): number {
    if (eventType) {
      return this.handlers.get(eventType)?.length || 0;
    }
    let total = 0;
    for (const handlers of this.handlers.values()) {
      total += handlers.length;
    }
    return total;
  }

  // ============ ADMIN ============

  clearDeadLetterQueue(): void {
    this.deadLetterQueue = [];
    this.metrics.deadLetterCount = 0;
  }

  clearEventStore(): void {
    this.eventStore = [];
  }

  resetMetrics(): void {
    this.metrics = {
      totalPublished: 0,
      totalProcessed: 0,
      totalFailed: 0,
      totalRetries: 0,
      deadLetterCount: 0,
      handlerCounts: {},
      eventTypeCounts: {},
      averageProcessingTimeMs: {},
    };
  }
}

// ============ SINGLETON EXPORT ============

export const eventBus = new EventBus();

// ============ CONVENIENCE HELPERS ============

export function subscribe<T extends DomainEvent>(
  eventType: T['type'],
  handler: EventHandler<T>,
  options?: { id?: string; priority?: number; retryCount?: number; retryDelayMs?: number }
) {
  return eventBus.subscribe(eventType, handler, options);
}

export function publish(event: DomainEvent): Promise<void> {
  return eventBus.publish(event);
}
