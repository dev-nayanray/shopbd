# ShopBD CommerceOS — Microservices Map

> **Version:** 5.0 | **Last Updated:** 2025-03-04 | **Status:** Production

---

## Table of Contents

1. [Service Overview](#service-overview)
2. [Service Dependency Graph](#service-dependency-graph)
3. [Service Details](#service-details)
   - [1. Auth Service](#1-auth-service)
   - [2. Product Service](#2-product-service)
   - [3. Order Service](#3-order-service)
   - [4. Inventory Service](#4-inventory-service)
   - [5. Payment Service](#5-payment-service)
   - [6. Vendor Service](#6-vendor-service)
   - [7. CRM Service](#7-crm-service)
   - [8. SaaS / Tenant Service](#8-saas--tenant-service)
   - [9. AI Engine Service](#9-ai-engine-service)
   - [10. Support Service](#10-support-service)
4. [Supporting Services](#supporting-services)
5. [Cross-Service Communication](#cross-service-communication)

---

## Service Overview

CommerceOS implements **10 primary domain services** within a modular monolith architecture. Each service owns its domain logic, database models, and API endpoints while communicating with other services through the internal Event Bus for asynchronous operations and direct function calls for synchronous requests.

```mermaid
graph TB
    subgraph "Core Commerce"
        AUTH["🔐 Auth"]
        PROD["📦 Product"]
        ORDER["🛒 Order"]
        INV["📊 Inventory"]
        PAY["💳 Payment"]
    end

    subgraph "Business Extensions"
        VENDOR["🏪 Vendor"]
        CRM["🤝 CRM"]
        SUPPORT["🎧 Support"]
    end

    subgraph "Platform"
        SAAS["🏢 SaaS / Tenant"]
        AI["🤖 AI Engine"]
    end

    ORDER --> AUTH
    ORDER --> PAY
    ORDER --> INV
    PROD --> INV
    VENDOR --> PROD
    VENDOR --> ORDER
    CRM --> AUTH
    SAAS --> AUTH
    SAAS --> PAY
    AI --> PROD
    AI --> ORDER

    style AUTH fill:#e74c3c,color:#fff
    style PROD fill:#2ecc71,color:#fff
    style ORDER fill:#3498db,color:#fff
    style INV fill:#f39c12,color:#fff
    style PAY fill:#9b59b6,color:#fff
    style VENDOR fill:#1abc9c,color:#fff
    style CRM fill:#e67e22,color:#fff
    style SAAS fill:#34495e,color:#fff
    style AI fill:#8e44ad,color:#fff
    style SUPPORT fill:#16a085,color:#fff
```

---

## Service Dependency Graph

```mermaid
graph LR
    Auth --> Order
    Auth --> CRM
    Auth --> SaaS
    Product --> Inventory
    Product --> AI
    Product --> Vendor
    Order --> Payment
    Order --> Inventory
    Order --> Vendor
    Order --> AI
    Payment --> SaaS
    SaaS --> Auth
    CRM --> Support
```

---

## Service Details

### 1. Auth Service

**Responsibility:** User authentication, authorization, session management, 2FA, and OAuth integration.

| Aspect | Detail |
|--------|--------|
| **Service Name** | Auth Service |
| **Library** | `src/lib/auth.ts`, `src/lib/auth-utils.ts` |
| **Primary Models** | User, Account, Session, LoginAttempt, VerificationToken |

**API Endpoints:**

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/[...nextauth]` | NextAuth.js handler (login, logout, callback) |
| POST | `/api/auth/register` | User registration |
| POST | `/api/auth/forgot-password` | Password reset request |
| POST | `/api/auth/reset-password` | Password reset confirmation |
| POST | `/api/auth/verify-email` | Email verification |
| POST | `/api/auth/2fa/enable` | Enable 2FA |
| POST | `/api/auth/2fa/verify` | Verify 2FA code |
| POST | `/api/auth/2fa/disable` | Disable 2FA |
| GET | `/api/auth/me` | Current user profile |
| GET | `/api/auth/user` | User details |
| GET | `/api/auth/logins` | Login history |

**Database Models:**
- `User` — Core user entity with role, status, 2FA, loyalty points
- `Account` — OAuth provider accounts (Google, GitHub)
- `Session` — User sessions
- `LoginAttempt` — Login audit trail
- `VerificationToken` — Email/password reset tokens

**Events Produced:**
- `user.registered` — New user created
- `user.login` — User signed in
- `user.password_reset` — Password reset completed
- `user.2fa_enabled` — 2FA activated

**Events Consumed:**
- `tenant.suspended` — Lock out tenant users
- `order.created` — Update user order count

**Dependencies:** Prisma (User, Account, Session), NextAuth.js, bcrypt (password hashing)

**Health Check:** `GET /api/auth/me` (returns 401 if not authenticated, 200 if session valid)

---

### 2. Product Service

**Responsibility:** Product catalog management, categories, brands, search, SEO, flash deals, and blog content.

| Aspect | Detail |
|--------|--------|
| **Service Name** | Product Service |
| **Library** | `src/lib/seo.ts`, `src/lib/image-utils.ts`, `src/lib/utils-ecommerce.ts` |
| **Primary Models** | Product, ProductImage, Category, Brand, Review, WishlistItem, BlogPost, FlashDeal, Coupon, SearchQuery |

**API Endpoints:**

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/products` | List products (paginated, filtered) |
| GET | `/api/products/[slug]` | Get product by slug |
| GET | `/api/categories` | List categories |
| GET | `/api/brands` | List brands |
| GET | `/api/search` | Search products |
| GET | `/api/reviews` | List reviews |
| GET | `/api/wishlist` | User wishlist |
| GET | `/api/flash-deals` | Active flash deals |
| GET | `/api/blog` | Blog posts |
| GET | `/api/coupons/verify` | Verify coupon code |
| POST | `/api/admin/products` | Create product (admin) |
| GET | `/api/admin/products` | List all products (admin) |

**Database Models:**
- `Product` — Core product entity with pricing, variants, SEO
- `ProductImage` — Product images with ordering
- `Category` — Hierarchical category tree
- `Brand` — Brand information
- `Review` — Customer reviews with ratings
- `WishlistItem` — User wishlist
- `BlogPost` — Blog content with SEO
- `FlashDeal` — Time-limited deals
- `Coupon` — Discount codes with conditions
- `SearchQuery` — Search analytics

**Events Produced:**
- `product.created` — New product added
- `product.updated` — Product modified
- `product.deleted` — Product removed
- `product.published` — Product goes live

**Events Consumed:**
- `inventory.low_stock` — Mark product as low stock
- `vendor.approved` — Enable vendor products

**Dependencies:** Prisma (Product models), Cache (productsCache, categoriesCache, brandsCache, seoCache), SEO utilities

**Health Check:** `GET /api/products?limit=1` (returns 200 with product array)

---

### 3. Order Service

**Responsibility:** Order lifecycle management, shipping, tracking, and fulfillment.

| Aspect | Detail |
|--------|--------|
| **Service Name** | Order Service |
| **Library** | `src/lib/utils-ecommerce.ts` |
| **Primary Models** | Order, OrderItem, ShippingAddress, CartItem, Notification |

**API Endpoints:**

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/orders` | List user orders |
| GET | `/api/orders/[id]` | Get order details |
| POST | `/api/orders` | Create order |
| GET | `/api/admin/orders` | List all orders (admin) |
| GET | `/api/shipping/track/[trackingNumber]` | Track shipment |
| POST | `/api/shipping/create` | Create shipment |
| GET | `/api/shipping/label/[orderId]` | Get shipping label |
| POST | `/api/shipping/pathao` | Pathao API proxy |
| POST | `/api/shipping/redx` | RedX API proxy |
| POST | `/api/shipping/steadfast` | Steadfast API proxy |
| POST | `/api/cart` | Update cart |

**Database Models:**
- `Order` — Order with status tracking (pending, paid, shipped, delivered, cancelled)
- `OrderItem` — Line items with product snapshot
- `ShippingAddress` — Delivery addresses
- `CartItem` — Shopping cart items
- `Notification` — Order status notifications

**Events Produced:**
- `order.created` — New order placed
- `order.paid` — Payment confirmed
- `order.shipped` — Order dispatched
- `order.delivered` — Order delivered
- `order.cancelled` — Order cancelled
- `order.refunded` — Order refunded

**Events Consumed:**
- `payment.received` — Mark order as paid
- `payment.failed` — Alert on payment failure
- `inventory.low_stock` — Flag low stock on order items

**Dependencies:** Prisma (Order models), Payment Service (payment verification), Inventory Service (stock deduction), Shipping carriers (Pathao, RedX, Steadfast)

**Health Check:** `GET /api/orders?limit=1` (authenticated) or `GET /api/shipping/track/test` (public)

---

### 4. Inventory Service

**Responsibility:** Stock management, warehouses, adjustments, purchase orders, WMS operations (pick/pack/ship), and supply chain management.

| Aspect | Detail |
|--------|--------|
| **Service Name** | Inventory Service |
| **Library** | Integrated in route handlers |
| **Primary Models** | Warehouse, InventoryLog, InventoryAlert, StockAdjustment, PurchaseOrder, PurchaseOrderItem, BinLocation, PickList, PackOrder, StockTransfer, Supplier, SupplierProduct, DemandForecast |

**API Endpoints:**

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/inventory/warehouses` | List warehouses |
| GET | `/api/inventory/warehouses/[id]` | Warehouse details |
| GET | `/api/inventory/logs` | Inventory change log |
| GET | `/api/inventory/alerts` | Stock alerts |
| POST | `/api/inventory/adjustments` | Stock adjustments |
| GET | `/api/inventory/purchase-orders` | List POs |
| GET | `/api/inventory/purchase-orders/[id]` | PO details |
| GET | `/api/wms/bin-locations` | Bin locations |
| GET | `/api/wms/pick-lists` | Pick lists |
| GET | `/api/wms/pack-orders` | Pack orders |
| GET | `/api/wms/stock-transfers` | Stock transfers |
| GET | `/api/scm/suppliers` | Suppliers |
| GET | `/api/scm/procurement` | Procurement data |
| GET | `/api/scm/demand-forecasts` | Demand forecasts |
| GET | `/api/scm/supplier-products` | Supplier product catalog |

**Database Models:**
- `Warehouse` — Warehouse locations and capacity
- `InventoryLog` — Audit trail for stock changes
- `InventoryAlert` — Low stock and threshold alerts
- `StockAdjustment` — Manual stock adjustments
- `PurchaseOrder` / `PurchaseOrderItem` — PO lifecycle
- `BinLocation` — WMS bin location mapping
- `PickList` — Pick list for order fulfillment
- `PackOrder` — Pack and ship orders
- `StockTransfer` — Inter-warehouse transfers
- `Supplier` — Supplier management
- `SupplierProduct` — Supplier-product relationships
- `DemandForecast` — AI-driven demand predictions

**Events Produced:**
- `inventory.low_stock` — Stock below threshold
- `inventory.updated` — Stock level changed
- `inventory.stock_transfer` — Inter-warehouse transfer initiated

**Events Consumed:**
- `order.created` — Decrement stock on order
- `order.cancelled` — Restore stock on cancellation
- `product.created` — Initialize stock records

**Dependencies:** Prisma (Inventory models), Product Service (product data), Order Service (stock deduction)

**Health Check:** `GET /api/inventory/warehouses?limit=1`

---

### 5. Payment Service

**Responsibility:** Multi-gateway payment processing, refunds, transaction management, and billing.

| Aspect | Detail |
|--------|--------|
| **Service Name** | Payment Service |
| **Library** | `src/lib/billing/index.ts` |
| **Primary Models** | Transaction (implied), SubscriptionInvoice, UsageRecord |

**API Endpoints:**

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/payments/create` | Create payment intent |
| POST | `/api/payments/stripe` | Stripe payment |
| POST | `/api/payments/bkash` | bKash payment |
| POST | `/api/payments/nagad` | Nagad payment |
| POST | `/api/payments/sslcommerz` | SSLCommerz payment |
| POST | `/api/payments/paypal` | PayPal payment |
| POST | `/api/payments/verify` | Verify payment |
| POST | `/api/payments/refund` | Process refund |
| GET | `/api/payments/transactions` | Transaction history |
| POST | `/api/payments/webhook/[gateway]` | Gateway webhooks |
| GET | `/api/billing/invoices` | Billing invoices |
| GET | `/api/billing/revenue` | Revenue analytics |
| GET | `/api/billing/usage` | Usage tracking |
| POST | `/api/billing/checkout` | Billing checkout |
| GET | `/api/billing/portal` | Customer portal |
| POST | `/api/billing/tax` | Tax calculation |

**Events Produced:**
- `payment.received` — Payment confirmed
- `payment.failed` — Payment declined
- `payment.refunded` — Refund processed

**Events Consumed:**
- `order.created` — Initiate payment
- `subscription.created` — Set up billing
- `subscription.renewed` — Process renewal payment

**Dependencies:** Stripe SDK, bKash API, Nagad API, SSLCommerz API, PayPal SDK, Prisma (billing models)

**Health Check:** `GET /api/payments/transactions?limit=1` (authenticated)

---

### 6. Vendor Service

**Responsibility:** Multi-vendor marketplace management, vendor onboarding, approvals, product management, earnings, and payouts.

| Aspect | Detail |
|--------|--------|
| **Service Name** | Vendor Service |
| **Library** | Integrated in route handlers |
| **Primary Models** | VendorProfile, VendorReview, VendorEarning, VendorWithdrawal |

**API Endpoints:**

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/vendors` | List vendors |
| GET | `/api/vendors/[id]` | Vendor details |
| GET | `/api/vendors/[id]/products` | Vendor products |
| GET | `/api/vendors/[id]/reviews` | Vendor reviews |
| POST | `/api/vendors/[id]/approve` | Approve vendor |
| GET | `/api/vendors/[id]/analytics` | Vendor analytics |
| GET | `/api/vendors/[id]/earnings` | Vendor earnings |
| GET | `/api/vendors/[id]/withdrawals` | Vendor withdrawals |
| POST | `/api/vendors/[id]/withdrawals/[wid]` | Process withdrawal |

**Database Models:**
- `VendorProfile` — Vendor business details, bank info, status
- `VendorReview` — Customer reviews for vendors
- `VendorEarning` — Earnings tracking and commission
- `VendorWithdrawal` — Payout requests and processing

**Events Produced:**
- `vendor.registered` — New vendor signup
- `vendor.approved` — Vendor approved by admin
- `vendor.payout` — Vendor payout processed

**Events Consumed:**
- `order.delivered` — Credit vendor earnings
- `order.refunded` — Debit vendor for refunds
- `product.created` — Associate product with vendor

**Dependencies:** Prisma (Vendor models), Auth Service (user association), Order Service (earnings calculation), Payment Service (payout processing)

**Health Check:** `GET /api/vendors?limit=1`

---

### 7. CRM Service

**Responsibility:** Customer relationship management — leads, deals, contacts, tasks, communications, and sales team management.

| Aspect | Detail |
|--------|--------|
| **Service Name** | CRM Service |
| **Library** | Integrated in route handlers |
| **Primary Models** | Lead, Deal, Contact, Task, Activity, Communication, SalesTeam |

**API Endpoints:**

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/crm/contacts` | List contacts |
| GET | `/api/crm/contacts/[id]` | Contact details |
| GET | `/api/crm/leads/score` | Lead scoring |
| GET | `/api/crm/deals` | List deals |
| GET | `/api/crm/deals/[id]` | Deal details |
| GET | `/api/crm/tasks` | List tasks |
| GET | `/api/crm/activities` | Activity log |
| GET | `/api/crm/communications` | Communication history |
| GET | `/api/crm/sales-team` | Sales team |

**Database Models:**
- `Lead` — Lead capture, scoring, source tracking
- `Deal` — Deal pipeline with stages and values
- `Contact` — CRM contacts
- `Task` — Follow-up tasks
- `Activity` — Activity timeline
- `Communication` — Email, call, meeting logs
- `SalesTeam` — Sales team management

**Events Produced:**
- `crm.lead_created` — New lead captured
- `crm.deal_won` — Deal closed

**Events Consumed:**
- `user.registered` — Create CRM contact
- `order.created` — Create deal from order
- `payment.received` — Update deal value

**Dependencies:** Prisma (CRM models), Auth Service (user data), Order Service (deal creation)

**Health Check:** `GET /api/crm/contacts?limit=1` (authenticated, admin)

---

### 8. SaaS / Tenant Service

**Responsibility:** Multi-tenant platform management, subscriptions, billing, themes, webhooks, API keys, SSO, fraud detection, and marketplace plugins.

| Aspect | Detail |
|--------|--------|
| **Service Name** | SaaS / Tenant Service |
| **Library** | `src/lib/tenant.ts`, `src/lib/subscription.ts`, `src/lib/theme-engine.ts`, `src/lib/webhook-dispatcher.ts`, `src/lib/api-key.ts` |
| **Primary Models** | Tenant, TenantUser, TenantSubscription, SubscriptionPlan, SubscriptionInvoice, UsageRecord, TenantThemeConfig, Theme, TenantAnalytic, CohortData, ConversionFunnel, ApiKey, Webhook, WebhookDelivery, Plugin, TenantPlugin, SearchConfig, SearchQuery, Currency, Language, Translation, TaxRule, GeoPricingRule, SsoConnection, FraudRule, FraudEvent, BotProtectionConfig, ErrorLog, PerformanceMetric, HealthCheck, Report, AiModel, AiRecommendation, CustomerSegment, DynamicPricingRule |

**API Endpoints:**

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET/POST | `/api/saas/tenants` | List/create tenants |
| GET/PATCH | `/api/saas/tenants/[id]` | Get/update tenant |
| POST | `/api/saas/tenants/[id]/suspend` | Suspend tenant |
| GET/POST | `/api/saas/subscriptions` | List/create subscriptions |
| GET/PATCH | `/api/saas/subscriptions/[id]` | Get/update subscription |
| POST | `/api/saas/subscriptions/[id]/cancel` | Cancel subscription |
| GET | `/api/saas/subscriptions/[id]/invoices` | Subscription invoices |
| GET/POST | `/api/saas/plans` | List/create plans |
| GET/PATCH | `/api/saas/plans/[id]` | Get/update plan |
| GET/POST | `/api/saas/api-keys` | List/create API keys |
| POST | `/api/saas/api-keys/[id]/rotate` | Rotate API key |
| GET/POST | `/api/saas/webhooks` | List/create webhooks |
| GET | `/api/saas/webhooks/[id]/deliveries` | Webhook delivery log |
| GET/POST | `/api/saas/themes` | List/create themes |
| GET/PATCH | `/api/saas/tenant-theme/*` | Tenant theme config |
| GET/POST | `/api/saas/sso` | SSO configuration |
| GET | `/api/saas/health` | Platform health |
| GET/POST | `/api/saas/fraud-rules` | Fraud detection rules |
| GET | `/api/saas/fraud-events` | Fraud event log |
| GET | `/api/saas/error-logs` | Error log |
| GET | `/api/saas/performance` | Performance metrics |
| GET/POST | `/api/saas/reports` | Reports |
| GET | `/api/saas/usage` | Usage tracking |
| GET/POST | `/api/saas/plugins` | Plugin marketplace |
| GET/POST | `/api/saas/tenant-plugins` | Tenant plugins |
| GET | `/api/saas/search/config` | Search configuration |
| GET | `/api/saas/search/analytics` | Search analytics |
| GET | `/api/saas/search/suggest` | Search suggestions |
| GET | `/api/saas/analytics/*` | Revenue, retention, cohort, CLV, funnels |
| GET | `/api/saas/currencies` | Currency list |
| GET | `/api/saas/languages` | Language list |
| GET | `/api/saas/translations` | Translations |
| GET | `/api/saas/tax-rules` | Tax rules |
| GET | `/api/saas/geo-pricing` | Geo-based pricing |
| GET | `/api/saas/bot-protection` | Bot protection config |
| POST | `/api/saas/stripe/checkout` | Stripe checkout session |
| POST | `/api/saas/stripe/webhook` | Stripe webhook handler |
| GET/POST | `/api/saas/ai/*` | AI features (forecast, recommendations, pricing, segments) |

**Events Produced:**
- `tenant.created` — New tenant provisioned
- `tenant.suspended` — Tenant suspended
- `tenant.plan_changed` — Subscription plan changed
- `subscription.created` — New subscription
- `subscription.renewed` — Subscription renewed
- `subscription.cancelled` — Subscription cancelled
- `subscription.expired` — Subscription expired
- `webhook.dispatched` — Webhook sent
- `webhook.failed` — Webhook delivery failed

**Events Consumed:**
- `payment.received` — Activate subscription
- `payment.failed` — Flag subscription issue
- `user.registered` — Add tenant user
- `order.created` — Track usage

**Dependencies:** Prisma (30+ SaaS models), Stripe SDK, Cache (settingsCache), Plugin Engine, Theme Engine, Webhook Dispatcher, API Key Manager

**Health Check:** `GET /api/saas/health`

---

### 9. AI Engine Service

**Responsibility:** AI-powered features including sales forecasting, SEO optimization, product descriptions, review analysis, copilot, and AI marketplace.

| Aspect | Detail |
|--------|--------|
| **Service Name** | AI Engine Service |
| **Library** | Integrated in route handlers |
| **Primary Models** | AiModel, AiRecommendation, CustomerSegment, DynamicPricingRule |

**API Endpoints:**

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/ai/sales-forecast` | Sales predictions |
| POST | `/api/ai/product-description` | AI-generated descriptions |
| GET | `/api/ai/review-analysis` | Review sentiment analysis |
| POST | `/api/ai/seo-meta` | SEO meta generation |
| POST | `/api/ai/tags` | Auto-tagging |
| GET | `/api/copilot/insights` | AI insights |
| GET/POST | `/api/copilot/conversations` | Copilot conversations |
| POST | `/api/copilot/conversations/[id]/messages` | Chat messages |
| GET/POST | `/api/ai-marketplace/agents` | AI agent marketplace |
| GET | `/api/ai-marketplace/agents/[id]` | Agent details |
| POST | `/api/ai-marketplace/installations` | Install agent |
| GET | `/api/saas/ai/forecast` | Revenue forecast |
| GET | `/api/saas/ai/recommendations` | Product recommendations |
| GET | `/api/saas/ai/pricing` | Dynamic pricing |
| GET | `/api/saas/ai/segments` | Customer segments |

**Events Consumed:**
- `order.created` — Feed forecast model
- `product.created` — Generate recommendations
- `payment.received` — Update revenue forecast

**Dependencies:** Prisma (AI models), Product Service (product data), Order Service (order data), External AI APIs

**Health Check:** `GET /api/copilot/insights` (authenticated)

---

### 10. Support Service

**Responsibility:** Customer support including tickets, live chat, knowledge base, FAQ, and announcements.

| Aspect | Detail |
|--------|--------|
| **Service Name** | Support Service |
| **Library** | Integrated in route handlers |
| **Primary Models** | SupportTicket, TicketReply, KnowledgeBase, FAQ, ChatConversation, ChatMessage, Announcement, PushSubscription |

**API Endpoints:**

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET/POST | `/api/support/tickets` | List/create tickets |
| GET/PATCH | `/api/support/tickets/[id]` | Get/update ticket |
| POST | `/api/support/tickets/[id]/replies` | Add reply |
| GET | `/api/support/knowledge-base` | KB articles |
| GET | `/api/support/knowledge-base/[slug]` | KB article detail |
| GET | `/api/support/faq` | FAQ list |
| GET/POST | `/api/support/chat` | Chat conversations |
| POST | `/api/support/chat/[id]/messages` | Chat messages |
| GET | `/api/comms/announcements` | Announcements |
| GET/POST | `/api/comms/channels` | Communication channels |
| GET/POST | `/api/comms/channels/[id]/messages` | Channel messages |
| GET/POST | `/api/comms/meetings` | Meeting management |
| POST | `/api/marketing/push/subscribe` | Push notification subscription |
| POST | `/api/marketing/push/send` | Send push notification |

**Events Consumed:**
- `order.shipped` — Auto-update ticket with tracking
- `payment.failed` — Create support ticket
- `user.registered` — Create support profile

**Dependencies:** Prisma (Support models), Auth Service (user data), Order Service (order context), Socket.IO (real-time chat)

**Health Check:** `GET /api/support/faq?limit=1`

---

## Supporting Services

### Realtime Service

| Aspect | Detail |
|--------|--------|
| **Port** | 3003 |
| **Library** | `mini-services/realtime-service/index.ts` |
| **Protocol** | Socket.IO |
| **Namespaces** | `/orders`, `/inventory`, `/notifications`, `/crm`, `/analytics` |

**Client Library:** `src/lib/realtime-client.ts`

### CMS Service

| Aspect | Detail |
|--------|--------|
| **Endpoints** | `/api/cms/blocks`, `/api/cms/pages`, `/api/cms/banners`, `/api/cms/sliders`, `/api/cms/menus` |
| **Models** | CmsBlock, CmsPage, Banner, Slider, Menu |

### ERP Service

| Aspect | Detail |
|--------|--------|
| **Endpoints** | `/api/erp/accounts`, `/api/erp/journal-entries`, `/api/erp/vendor-bills`, `/api/erp/cost-centers`, `/api/erp/assets`, `/api/erp/financial-statements` |
| **Models** | ErpAccount, JournalEntry, JournalEntryLine, VendorBill, CostCenter, FixedAsset, FinancialStatement |

### HRM Service

| Aspect | Detail |
|--------|--------|
| **Endpoints** | `/api/hrm/employees`, `/api/hrm/departments`, `/api/hrm/attendance`, `/api/hrm/leave-requests`, `/api/hrm/payroll`, `/api/hrm/performance` |
| **Models** | Employee, Department, Attendance, LeaveRequest, PayrollRecord, PerformanceReview |

### POS Service

| Aspect | Detail |
|--------|--------|
| **Endpoints** | `/api/pos/terminals`, `/api/pos/transactions`, `/api/pos/sessions` |
| **Models** | PosTerminal, PosTransaction, PosSession |

### DevOps Service

| Aspect | Detail |
|--------|--------|
| **Endpoints** | `/api/devops/deployments`, `/api/devops/infrastructure`, `/api/devops/scaling`, `/api/devops/disaster-recovery` |
| **Models** | Deployment, Infrastructure, ScalingPolicy |

### Workflow Service

| Aspect | Detail |
|--------|--------|
| **Endpoints** | `/api/workflow/workflows`, `/api/workflow/workflows/[id]/steps`, `/api/workflow/workflows/[id]/execute` |
| **Models** | Workflow, WorkflowStep, WorkflowExecution |

### DMS Service

| Aspect | Detail |
|--------|--------|
| **Endpoints** | `/api/dms/files`, `/api/dms/folders`, `/api/dms/files/[id]/versions`, `/api/dms/files/[id]/approvals` |
| **Models** | DmsFile, DmsFolder, FileVersion, FileApproval |

### Blockchain Service

| Aspect | Detail |
|--------|--------|
| **Endpoints** | `/api/blockchain/certificates`, `/api/blockchain/verify`, `/api/blockchain/supply-chain` |
| **Models** | BlockchainCertificate, SupplyChainRecord |

### Data Lake Service

| Aspect | Detail |
|--------|--------|
| **Endpoints** | `/api/data-lake/queries`, `/api/data-lake/events`, `/api/data-lake/cdp` |
| **Models** | DataWarehouseQuery, EventStream, CustomerDataProfile |

### Marketing Service

| Aspect | Detail |
|--------|--------|
| **Endpoints** | `/api/marketing/email-campaigns`, `/api/marketing/referrals`, `/api/marketing/affiliates`, `/api/marketing/loyalty`, `/api/marketing/push/*` |
| **Models** | EmailCampaign, Referral, Affiliate, LoyaltyTransaction, PushSubscription |

### Developer Service

| Aspect | Detail |
|--------|--------|
| **Endpoints** | `/api/developer/api-keys`, `/api/developer/docs`, `/api/developer/sdk` |
| **Libraries** | `src/lib/developer/openapi.ts`, `src/lib/developer/sdk-generator.ts`, `src/lib/developer/api-keys.ts`, `src/lib/developer/webhook-tester.ts` |

---

## Cross-Service Communication

### Synchronous Communication (Request/Response)

```mermaid
graph LR
    API_Route["API Route Handler"] --> Service["Domain Service"]
    Service --> Prisma["Prisma ORM"]
    Service --> Cache["Cache Layer"]
    Service --> External["External API"]
```

Synchronous calls are used for:
- Direct CRUD operations within a domain
- Data retrieval from other domains (read-only)
- External API calls (payment gateways, shipping carriers)

### Asynchronous Communication (Event-Driven)

```mermaid
graph LR
    Producer["Producer Service"] --> EventBus["Event Bus"]
    EventBus --> Consumer1["Consumer 1<br/>Cache Invalidation"]
    EventBus --> Consumer2["Consumer 2<br/>Webhook Dispatch"]
    EventBus --> Consumer3["Consumer 3<br/>Analytics"]
    EventBus --> Consumer4["Consumer 4<br/>Notification"]
```

Asynchronous events are used for:
- Cross-domain state changes (order → inventory → notification)
- Webhook dispatching
- Cache invalidation
- Analytics collection
- Audit logging

### Communication Patterns

| Pattern | Use Case | Example |
|---------|----------|---------|
| **Direct Call** | Within same request context | Product lookup in order handler |
| **Event Fire** | Side effects after state change | `order.created` → inventory deduction |
| **Event Subscribe** | React to domain changes | Payment handler listens to `order.created` |
| **Webhook** | External system notification | Stripe webhook → payment confirmation |
| **Real-time Push** | Live updates to clients | Socket.IO → order status update |
