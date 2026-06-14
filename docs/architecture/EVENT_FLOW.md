# ShopBD CommerceOS — Event Flow Architecture

> **Version:** 5.0 | **Last Updated:** 2025-03-04 | **Status:** Production

---

## Table of Contents

1. [Event-Driven Architecture Overview](#event-driven-architecture-overview)
2. [Event Bus Architecture](#event-bus-architecture)
3. [Domain Events Catalog](#domain-events-catalog)
4. [Event Flow Diagrams](#event-flow-diagrams)
5. [Event Handler Registration](#event-handler-registration)
6. [Event Replay Procedures](#event-replay-procedures)
7. [Dead Letter Queue Handling](#dead-letter-queue-handling)
8. [Event Middleware](#event-middleware)
9. [Event Metrics & Monitoring](#event-metrics--monitoring)

---

## Event-Driven Architecture Overview

CommerceOS uses an internal **Event Bus** to implement asynchronous, decoupled communication between domain services. The event bus follows a **publish-subscribe** pattern with typed events, priority-based handler execution, automatic retries with exponential backoff, and a dead letter queue for failed events.

```mermaid
graph TB
    subgraph "Event Producers"
        OrderSvc["Order Service"]
        ProductSvc["Product Service"]
        PaymentSvc["Payment Service"]
        AuthSvc["Auth Service"]
        InvSvc["Inventory Service"]
        VendorSvc["Vendor Service"]
        SaaSSvc["SaaS Service"]
        CRMSvc["CRM Service"]
        SystemSvc["System"]
    end

    subgraph "Event Bus Core"
        EventBus["EventBus Singleton"]
        MW["Middleware Chain"]
        EventStore["Event Store<br/>10K events / Ring buffer"]
        DLQ["Dead Letter Queue<br/>1K events max"]
    end

    subgraph "Event Consumers"
        CacheInv["Cache Invalidation Handler"]
        WebhookDisp["Webhook Dispatcher"]
        NotifHandler["Notification Handler"]
        InvUpdate["Inventory Update Handler"]
        Analytics["Analytics Collector"]
        AuditLog["Audit Logger"]
        VendorNotify["Vendor Notification"]
        TenantHandler["Tenant Handler"]
    end

    OrderSvc --> EventBus
    ProductSvc --> EventBus
    PaymentSvc --> EventBus
    AuthSvc --> EventBus
    InvSvc --> EventBus
    VendorSvc --> EventBus
    SaaSSvc --> EventBus
    CRMSvc --> EventBus
    SystemSvc --> EventBus

    EventBus --> MW
    MW --> EventStore
    MW --> CacheInv
    MW --> WebhookDisp
    MW --> NotifHandler
    MW --> InvUpdate
    MW --> Analytics
    MW --> AuditLog
    MW --> VendorNotify
    MW --> TenantHandler
    EventBus --> DLQ
```

---

## Event Bus Architecture

The event bus is implemented in `src/lib/event-bus.ts` as a singleton `EventBus` class with the following capabilities:

| Feature | Implementation |
|---------|---------------|
| **Publish/Subscribe** | Type-safe event dispatch with discriminated unions |
| **Handler Priority** | Higher priority handlers execute first |
| **Retry Logic** | Configurable retry count with exponential backoff (1s → 2s → 4s) |
| **Event Store** | In-memory ring buffer (10K max) for replay |
| **Dead Letter Queue** | Failed events after retries (1K max) |
| **Middleware** | Global event transformation/filtering pipeline |
| **Metrics** | Real-time event processing metrics |

```mermaid
sequenceDiagram
    participant P as Producer
    participant EB as EventBus
    participant MW as Middleware
    participant ES as Event Store
    participant H as Handler(s)
    participant DLQ as Dead Letter Queue

    P->>EB: publish(event)
    EB->>MW: run middleware chain
    MW-->>EB: filtered/transformed event (or null)

    alt Event filtered out (null)
        EB-->>P: return (event dropped)
    else Event passes
        EB->>ES: store event
        EB->>H: execute handlers (parallel)

        alt Handler succeeds
            H-->>EB: success
            EB->>ES: mark processed
        else Handler fails after retries
            H-->>EB: failure
            EB->>DLQ: send to dead letter queue
            EB->>ES: mark unprocessed
        end
    end
```

---

## Domain Events Catalog

### Order Events (6 events)

| Event | Payload | Produced By | Consumed By |
|-------|---------|-------------|-------------|
| `order.created` | `{ orderId, tenantId, customerId, total, currency }` | Order Service | Inventory, Notification, Webhook, Analytics, Vendor, CRM |
| `order.paid` | `{ orderId, tenantId, amount, paymentMethod, transactionId }` | Payment Service | Notification, Webhook, Vendor, Analytics |
| `order.shipped` | `{ orderId, tenantId, trackingNumber, carrier }` | Order/Shipping | Notification, Webhook, Analytics |
| `order.delivered` | `{ orderId, tenantId }` | Order/Shipping | Notification, Vendor (earnings), Analytics |
| `order.cancelled` | `{ orderId, tenantId, reason }` | Order Service | Inventory (restore), Notification, Webhook, Analytics |
| `order.refunded` | `{ orderId, tenantId, amount, reason }` | Payment Service | Inventory (restore), Vendor (debit), Notification, Webhook |

### Product Events (4 events)

| Event | Payload | Produced By | Consumed By |
|-------|---------|-------------|-------------|
| `product.created` | `{ productId, tenantId, vendorId, name, price }` | Product Service | Cache invalidation, Search index, Webhook |
| `product.updated` | `{ productId, tenantId, changes[] }` | Product Service | Cache invalidation, Search index, Webhook |
| `product.deleted` | `{ productId, tenantId }` | Product Service | Cache invalidation, Search index |
| `product.published` | `{ productId, tenantId }` | Product Service | Cache invalidation, Notification, Search index |

### Inventory Events (3 events)

| Event | Payload | Produced By | Consumed By |
|-------|---------|-------------|-------------|
| `inventory.low_stock` | `{ productId, tenantId, warehouseId, currentStock, threshold }` | Inventory Service | Notification, Product (mark low stock), Webhook |
| `inventory.updated` | `{ productId, tenantId, warehouseId, previousStock, newStock, reason }` | Inventory Service | Analytics, Cache invalidation |
| `inventory.stock_transfer` | `{ transferId, tenantId, fromWarehouse, toWarehouse, productId, quantity }` | Inventory/WMS | Notification, Analytics |

### User Events (4 events)

| Event | Payload | Produced By | Consumed By |
|-------|---------|-------------|-------------|
| `user.registered` | `{ userId, email, role }` | Auth Service | CRM (create contact), Notification, Webhook, Tenant |
| `user.login` | `{ userId, ip, userAgent }` | Auth Service | Security, Analytics, Audit |
| `user.password_reset` | `{ userId, email }` | Auth Service | Notification, Audit |
| `user.2fa_enabled` | `{ userId }` | Auth Service | Security, Audit |

### Tenant Events (3 events)

| Event | Payload | Produced By | Consumed By |
|-------|---------|-------------|-------------|
| `tenant.created` | `{ tenantId, name, plan, ownerId }` | SaaS Service | Notification, Provisioning, Webhook |
| `tenant.suspended` | `{ tenantId, reason }` | SaaS Service | Auth (lock users), Notification, Webhook |
| `tenant.plan_changed` | `{ tenantId, oldPlan, newPlan }` | SaaS Service | Billing, Notification, Webhook |

### Payment Events (3 events)

| Event | Payload | Produced By | Consumed By |
|-------|---------|-------------|-------------|
| `payment.received` | `{ paymentId, tenantId, orderId, amount, gateway }` | Payment Service | Order (mark paid), Subscription, Webhook, Analytics |
| `payment.failed` | `{ paymentId, tenantId, orderId, amount, gateway, error }` | Payment Service | Notification, Support (ticket), Webhook |
| `payment.refunded` | `{ paymentId, tenantId, orderId, amount }` | Payment Service | Order (mark refunded), Vendor, Webhook, Analytics |

### Subscription Events (4 events)

| Event | Payload | Produced By | Consumed By |
|-------|---------|-------------|-------------|
| `subscription.created` | `{ subscriptionId, tenantId, planId }` | SaaS Service | Billing, Notification, Webhook |
| `subscription.renewed` | `{ subscriptionId, tenantId }` | SaaS Service | Billing, Notification, Webhook |
| `subscription.cancelled` | `{ subscriptionId, tenantId, reason }` | SaaS Service | Billing, Notification, Webhook, Tenant |
| `subscription.expired` | `{ subscriptionId, tenantId }` | SaaS Service | Billing, Notification, Tenant (suspend) |

### Vendor Events (3 events)

| Event | Payload | Produced By | Consumed By |
|-------|---------|-------------|-------------|
| `vendor.registered` | `{ vendorId, storeName }` | Vendor Service | Notification (admin), Webhook |
| `vendor.approved` | `{ vendorId }` | Vendor Service | Notification (vendor), Webhook |
| `vendor.payout` | `{ vendorId, amount, method }` | Vendor/Payment | Notification, Webhook, Analytics |

### Webhook Events (2 events)

| Event | Payload | Produced By | Consumed By |
|-------|---------|-------------|-------------|
| `webhook.dispatched` | `{ webhookId, tenantId, url, event, statusCode }` | Webhook Dispatcher | Analytics, Error tracking |
| `webhook.failed` | `{ webhookId, tenantId, url, event, error }` | Webhook Dispatcher | Retry logic, Notification, Error tracking |

### CRM Events (2 events)

| Event | Payload | Produced By | Consumed By |
|-------|---------|-------------|-------------|
| `crm.lead_created` | `{ leadId, tenantId, source, score }` | CRM Service | Notification, Webhook, Analytics |
| `crm.deal_won` | `{ dealId, tenantId, amount }` | CRM Service | Analytics, Notification, Webhook |

### System Events (2 events)

| Event | Payload | Produced By | Consumed By |
|-------|---------|-------------|-------------|
| `system.error` | `{ service, error, stack? }` | Any Service | Error Tracker, Notification, Audit |
| `system.health_check` | `{ service, status, latencyMs }` | Health Monitor | Observability, Alerting |

**Total: 36 domain events**

---

## Event Flow Diagrams

### Order Lifecycle Flow

```mermaid
sequenceDiagram
    participant C as Customer
    participant OS as Order Service
    participant EB as Event Bus
    participant IS as Inventory Service
    participant PS as Payment Service
    participant NS as Notification
    participant WH as Webhook
    participant VS as Vendor Service

    C->>OS: Place Order
    OS->>EB: order.created
    EB->>IS: Decrement Stock
    EB->>NS: Send Confirmation Email
    EB->>WH: Dispatch Webhooks
    EB->>VS: Notify Vendor

    OS->>PS: Process Payment
    alt Payment Success
        PS->>EB: payment.received
        EB->>OS: Mark Order Paid
        EB->>NS: Payment Confirmation
        EB->>WH: Payment Webhook
        OS->>EB: order.paid
    else Payment Failed
        PS->>EB: payment.failed
        EB->>NS: Payment Failed Alert
        EB->>WH: Payment Failed Webhook
    end

    OS->>EB: order.shipped
    EB->>NS: Shipping Notification
    EB->>WH: Shipping Webhook

    OS->>EB: order.delivered
    EB->>VS: Credit Vendor Earnings
    EB->>NS: Delivery Confirmation
    EB->>WH: Delivery Webhook
```

### Product Lifecycle Flow

```mermaid
sequenceDiagram
    participant V as Vendor/Admin
    participant PS as Product Service
    participant EB as Event Bus
    participant CI as Cache Invalidation
    participant SI as Search Index
    participant WH as Webhook
    participant IS as Inventory Service

    V->>PS: Create Product
    PS->>EB: product.created
    EB->>CI: Invalidate products:*, category:*
    EB->>SI: Index Product
    EB->>WH: Dispatch Webhooks
    EB->>IS: Initialize Stock Record

    V->>PS: Update Product
    PS->>EB: product.updated
    EB->>CI: Invalidate product:{slug}, products:*
    EB->>SI: Re-index Product
    EB->>WH: Dispatch Webhooks

    V->>PS: Publish Product
    PS->>EB: product.published
    EB->>CI: Invalidate products:*
    EB->>SI: Make Searchable
    EB->>WH: Dispatch Webhooks
```

### Inventory Alert Flow

```mermaid
sequenceDiagram
    participant OS as Order Service
    participant IS as Inventory Service
    participant EB as Event Bus
    participant NS as Notification
    participant WH as Webhook
    participant PS as Product Service

    OS->>IS: Decrement Stock
    IS->>IS: Check Threshold
    alt Stock Below Threshold
        IS->>EB: inventory.low_stock
        EB->>NS: Alert Admin
        EB->>WH: Dispatch Webhooks
        EB->>PS: Mark Product Low Stock
    end
    IS->>EB: inventory.updated
    EB->>WH: Dispatch Webhooks
```

### Subscription Lifecycle Flow

```mermaid
sequenceDiagram
    participant T as Tenant
    participant SS as SaaS Service
    participant EB as Event Bus
    participant PS as Payment Service
    participant NS as Notification
    participant WH as Webhook
    participant AS as Auth Service

    T->>SS: Create Subscription
    SS->>EB: subscription.created
    EB->>PS: Setup Billing
    EB->>NS: Welcome Email
    EB->>WH: Dispatch Webhooks

    Note over SS: Renewal Time
    SS->>EB: subscription.renewed
    EB->>PS: Process Renewal Payment
    EB->>NS: Renewal Confirmation
    EB->>WH: Dispatch Webhooks

    alt Cancellation
        T->>SS: Cancel Subscription
        SS->>EB: subscription.cancelled
        EB->>NS: Cancellation Email
        EB->>WH: Dispatch Webhooks
    end

    alt Expiration
        SS->>EB: subscription.expired
        EB->>AS: Lock Tenant Users
        EB->>NS: Expiration Notice
        SS->>EB: tenant.suspended
    end
```

### Multi-Service Order Flow (End-to-End)

```mermaid
graph TD
    A["Customer Places Order"] --> B["order.created"]
    B --> C["Inventory: Decrement Stock"]
    B --> D["Notification: Confirmation Email"]
    B --> E["Webhook: Dispatch"]
    B --> F["CRM: Create Deal"]
    B --> G["Analytics: Track"]

    H["Payment Processed"] --> I["payment.received"]
    I --> J["Order: Mark Paid"]
    I --> K["Notification: Payment Receipt"]
    I --> L["Webhook: Dispatch"]
    I --> M["Subscription: Activate (if recurring)"]

    N["Order Shipped"] --> O["order.shipped"]
    O --> P["Notification: Shipping Alert"]
    O --> Q["Webhook: Dispatch"]

    R["Order Delivered"] --> S["order.delivered"]
    S --> T["Vendor: Credit Earnings"]
    S --> U["Notification: Delivery Confirmation"]
    S --> V["CRM: Update Deal Status"]
    S --> W["Analytics: Track Conversion"]

    C --> X["inventory.updated"]
    C -->|Below Threshold| Y["inventory.low_stock"]
    Y --> Z["Notification: Restock Alert"]
    Y --> AA["Product: Mark Low Stock"]
```

---

## Event Handler Registration

All event handlers are registered in `src/lib/event-handlers.ts` via the `registerEventHandlers()` function, called at application startup.

### Registration Pattern

```typescript
import { subscribe } from '@/lib/event-bus';

// Register handler with options
const unsubscribe = subscribe(
  'order.created',           // Event type (type-safe)
  handlerFunction,           // Async handler function
  {
    id: 'inventory-decrement',  // Unique handler ID
    priority: 10,               // Higher = runs first
    retryCount: 3,              // Max retries
    retryDelayMs: 1000,         // Initial retry delay (exponential backoff)
  }
);

// Cleanup
unsubscribe();
```

### Registered Handlers

| Handler ID | Event Type | Priority | Retries | Description |
|-----------|-----------|----------|---------|-------------|
| `inventory-decrement` | `order.created` | 10 | 3 | Decrement stock for order items |
| `order-notification` | `order.created` | 5 | 3 | Send order confirmation notification |
| `order-webhook` | `order.created` | 3 | 3 | Dispatch tenant webhooks |
| `order-analytics` | `order.created` | 1 | 2 | Track order analytics |
| `order-crm` | `order.created` | 1 | 2 | Create CRM deal |
| `inventory-restore-cancel` | `order.cancelled` | 10 | 3 | Restore stock on cancellation |
| `order-cancel-notification` | `order.cancelled` | 5 | 3 | Send cancellation notification |
| `order-cancel-webhook` | `order.cancelled` | 3 | 3 | Dispatch webhooks |
| `inventory-restore-refund` | `order.refunded` | 10 | 3 | Restore stock on refund |
| `vendor-debit-refund` | `order.refunded` | 8 | 3 | Debit vendor for refund |
| `order-paid-notification` | `order.paid` | 5 | 3 | Payment confirmation notification |
| `order-paid-webhook` | `order.paid` | 3 | 3 | Dispatch webhooks |
| `order-shipped-notification` | `order.shipped` | 5 | 3 | Shipping notification |
| `order-delivered-vendor-credit` | `order.delivered` | 10 | 3 | Credit vendor earnings |
| `order-delivered-notification` | `order.delivered` | 5 | 3 | Delivery confirmation |
| `product-cache-invalidation` | `product.created` | 10 | 2 | Invalidate product caches |
| `product-updated-cache` | `product.updated` | 10 | 2 | Invalidate product caches |
| `product-deleted-cache` | `product.deleted` | 10 | 2 | Invalidate product caches |
| `product-published-cache` | `product.published` | 10 | 2 | Invalidate product caches |
| `product-webhook` | `product.created/updated/published` | 3 | 3 | Dispatch webhooks |
| `low-stock-notification` | `inventory.low_stock` | 10 | 3 | Alert admin for restock |
| `low-stock-product-flag` | `inventory.low_stock` | 8 | 2 | Mark product low stock |
| `inventory-webhook` | `inventory.updated` | 3 | 3 | Dispatch webhooks |
| `user-registered-notification` | `user.registered` | 5 | 3 | Welcome email |
| `user-registered-crm` | `user.registered` | 3 | 2 | Create CRM contact |
| `user-registered-webhook` | `user.registered` | 3 | 3 | Dispatch webhooks |
| `user-login-audit` | `user.login` | 5 | 2 | Audit log entry |
| `user-login-security` | `user.login` | 8 | 2 | Security check |
| `tenant-created-notification` | `tenant.created` | 5 | 3 | Provisioning notification |
| `tenant-created-webhook` | `tenant.created` | 3 | 3 | Dispatch webhooks |
| `tenant-suspended-auth` | `tenant.suspended` | 10 | 3 | Lock tenant users |
| `tenant-plan-changed-billing` | `tenant.plan_changed` | 5 | 3 | Update billing |
| `payment-received-order` | `payment.received` | 10 | 3 | Mark order as paid |
| `payment-received-subscription` | `payment.received` | 8 | 3 | Activate subscription |
| `payment-received-webhook` | `payment.received` | 3 | 3 | Dispatch webhooks |
| `payment-failed-notification` | `payment.failed` | 5 | 3 | Alert customer |
| `payment-failed-support` | `payment.failed` | 3 | 2 | Create support ticket |
| `subscription-webhook` | `subscription.*` | 3 | 3 | Dispatch webhooks |
| `vendor-registered-notification` | `vendor.registered` | 5 | 3 | Notify admin |
| `vendor-approved-notification` | `vendor.approved` | 5 | 3 | Notify vendor |
| `vendor-payout-webhook` | `vendor.payout` | 3 | 3 | Dispatch webhooks |
| `webhook-dispatched-metrics` | `webhook.dispatched` | 1 | 1 | Track metrics |
| `webhook-failed-retry` | `webhook.failed` | 5 | 3 | Retry webhook delivery |
| `system-error-tracking` | `system.error` | 10 | 1 | Error tracker |
| `system-health-metrics` | `system.health_check` | 1 | 1 | Health metrics |

---

## Event Replay Procedures

The event bus supports replaying events from the in-memory event store for recovery and debugging purposes.

### Replay API

```typescript
// Replay all events of a specific type
const count = await eventBus.replayEvents({ eventType: 'order.created' });

// Replay events within a time range
const count = await eventBus.replayEvents({
  fromTimestamp: Date.now() - 3600000, // Last hour
  toTimestamp: Date.now(),
});

// Replay events for a specific handler only
const count = await eventBus.replayEvents({
  eventType: 'order.created',
  handlerFilter: 'inventory-decrement',
});

// Query the event store
const events = eventBus.getEventStore({
  eventType: 'payment.failed',
  fromTimestamp: Date.now() - 86400000, // Last 24 hours
  limit: 50,
  offset: 0,
});
```

### Replay Scenarios

| Scenario | Procedure |
|----------|-----------|
| **Handler Bug Fix** | Fix handler → Replay events of affected type → Verify processing |
| **New Handler** | Register new handler → Replay relevant historical events |
| **Data Recovery** | Identify time range of data loss → Replay all events in range |
| **Integration Recovery** | Fix external integration → Replay failed webhook events |

### Replay Safety Guidelines

1. **Idempotency**: Handlers must be idempotent — replaying the same event multiple times should produce the same result
2. **Ordering**: Events are replayed in timestamp order
3. **Partial Replay**: Use `handlerFilter` to replay only specific handlers
4. **Production Caution**: Always replay in staging first; use `eventType` filter to limit blast radius
5. **Event Store Size**: In-memory store holds up to 10,000 events; older events are evicted

---

## Dead Letter Queue Handling

### How Events Enter the DLQ

```mermaid
graph TD
    Handler["Handler Execution"] -->|Success| Done["Done"]
    Handler -->|Failure| Retry1["Retry 1<br/>Delay: 1s"]
    Retry1 -->|Success| Done
    Retry1 -->|Failure| Retry2["Retry 2<br/>Delay: 2s"]
    Retry2 -->|Success| Done
    Retry2 -->|Failure| Retry3["Retry 3<br/>Delay: 4s"]
    Retry3 -->|Success| Done
    Retry3 -->|Failure| DLQ["Dead Letter Queue"]

    style DLQ fill:#e74c3c,color:#fff
```

### DLQ Management API

```typescript
// View dead letter entries
const dlqEntries = eventBus.getDeadLetterQueue();
// Each entry: { id, event, handlerId, error, timestamp, retryCount }

// Retry a specific DLQ entry
const retried = await eventBus.retryDeadLetter('dlq-1709...abc');

// Retry all DLQ entries
const retriedAll = await eventBus.retryDeadLetter(); // No ID = retry all

// Clear the DLQ
eventBus.clearDeadLetterQueue();

// DLQ metrics
const metrics = eventBus.getMetrics();
console.log(metrics.deadLetterCount);
```

### DLQ Alerting & Monitoring

| Metric | Alert Threshold | Action |
|--------|----------------|--------|
| DLQ size > 0 | Warning | Investigate failing handlers |
| DLQ size > 50 | Critical | Page on-call, fix handler |
| DLQ entry retry count > 5 | Warning | Permanent failure likely |
| Same error fingerprint > 3 | Critical | Systemic issue detected |

### DLQ Processing Runbook

1. **Identify**: Check `eventBus.getDeadLetterQueue()` for failing entries
2. **Analyze**: Review the `error` field and `handlerId` to identify root cause
3. **Fix**: Deploy fix for the failing handler
4. **Retry**: Call `eventBus.retryDeadLetter(entryId)` or `retryDeadLetter()` for all
5. **Verify**: Confirm events processed successfully and DLQ is empty
6. **Clear**: If events are permanently unprocessable, `clearDeadLetterQueue()`

---

## Event Middleware

The event bus supports a global middleware pipeline that can transform or filter events before they reach handlers.

### Middleware API

```typescript
import { eventBus } from '@/lib/event-bus';

// Add middleware
eventBus.use((event) => {
  // Filter out events for suspended tenants
  if (event.payload.tenantId === 'suspended-tenant-id') {
    return null; // Return null to drop the event
  }

  // Transform event (add metadata)
  return {
    ...event,
    metadata: {
      ...event.metadata,
      processedAt: new Date().toISOString(),
      source: 'commerceos',
    },
  };
});
```

### Built-in Middleware Patterns

| Pattern | Use Case | Implementation |
|---------|----------|----------------|
| **Tenant Filter** | Drop events for suspended tenants | Return `null` for suspended tenantIds |
| **Event Enrichment** | Add trace context to events | Add `traceId`, `spanId` to metadata |
| **Rate Limiting** | Prevent event storms | Track event frequency per type, delay if threshold exceeded |
| **Audit Logging** | Log all events for compliance | Forward to audit log before handlers |
| **Schema Validation** | Validate event payload | Return null for invalid payloads |

---

## Event Metrics & Monitoring

### Available Metrics

```typescript
const metrics = eventBus.getMetrics();
```

| Metric | Type | Description |
|--------|------|-------------|
| `totalPublished` | Counter | Total events published |
| `totalProcessed` | Counter | Events successfully processed |
| `totalFailed` | Counter | Events that failed processing |
| `totalRetries` | Counter | Retry attempts made |
| `deadLetterCount` | Gauge | Current DLQ size |
| `handlerCounts` | Map | Number of handlers per event type |
| `eventTypeCounts` | Map | Events published per type |
| `averageProcessingTimeMs` | Map | Average processing time per event type |

### Health Indicators

```mermaid
graph LR
    subgraph "Healthy"
        H1["DLQ: 0"]
        H2["Failed: < 1%"]
        H3["Processing: < 100ms avg"]
    end

    subgraph "Degraded"
        D1["DLQ: 1-50"]
        D2["Failed: 1-5%"]
        D3["Processing: 100ms-1s avg"]
    end

    subgraph "Unhealthy"
        U1["DLQ: > 50"]
        U2["Failed: > 5%"]
        U3["Processing: > 1s avg"]
    end

    H1 --> D1 --> U1
```

### Monitoring Dashboard

| Metric | Query | Alert |
|--------|-------|-------|
| Event throughput | `eventTypeCounts` by type | < 10/min (abnormal) |
| Processing latency | `averageProcessingTimeMs` | > 500ms |
| Failure rate | `totalFailed / totalPublished` | > 1% |
| DLQ growth | `deadLetterCount` | > 0 |
| Handler coverage | `handlerCounts` by type | 0 handlers for any type |

### Integration with Observability Stack

The event bus integrates with the CommerceOS observability stack:

- **Tracer**: Each event publish creates a span with handler execution times
- **Metrics**: Event counts and processing times feed into the Metrics Collector
- **Error Tracker**: Failed events are captured with service context
- **Logger**: All event operations are logged with structured context
