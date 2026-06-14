# ShopBD CommerceOS — System Architecture

> **Version:** 5.0 | **Last Updated:** 2025-03-04 | **Status:** Production

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [High-Level System Diagram](#high-level-system-diagram)
3. [Layer Breakdown](#layer-breakdown)
   - [Frontend Layer](#1-frontend-layer)
   - [API Gateway Layer](#2-api-gateway-layer)
   - [Service Layer](#3-service-layer)
   - [Event Bus Layer](#4-event-bus-layer)
   - [Data Layer](#5-data-layer)
   - [Cache Layer](#6-cache-layer)
   - [External Integrations](#7-external-integrations)
   - [Observability Stack](#8-observability-stack)
   - [Plugin System](#9-plugin-system)
   - [Infrastructure](#10-infrastructure)
4. [Request Lifecycle](#request-lifecycle)
5. [Cross-Cutting Concerns](#cross-cutting-concerns)
6. [Technology Stack](#technology-stack)

---

## Architecture Overview

CommerceOS is a **modular monolith** built on Next.js that implements domain-driven design principles with an internal event bus. The architecture follows a layered approach where each layer has clear responsibilities and communication patterns:

- **Synchronous** communication via REST API routes for request/response operations
- **Asynchronous** communication via the internal Event Bus for cross-domain events
- **Cached** data access through a multi-tier caching strategy
- **Observable** at every layer with OpenTelemetry-compatible tracing, metrics, and error tracking

The system is designed for **multi-tenant SaaS** operation, supporting tenant isolation at the data, cache, and event layers while running on a shared infrastructure.

---

## High-Level System Diagram

```mermaid
graph TB
    subgraph "Client Layer"
        Browser["Web Browser"]
        Mobile["Mobile App"]
        POS["POS Terminal"]
        API_Client["API Client / SDK"]
    end

    subgraph "CDN / Edge"
        CloudFront["CloudFront CDN"]
        Edge_Cache["Edge Cache"]
    end

    subgraph "Load Balancer"
        Nginx["Nginx / Ingress"]
    end

    subgraph "Frontend Layer — Next.js"
        SSR["SSR Pages"]
        CSR["CSR Components"]
        API_Routes["API Routes"]
        Middleware["Middleware<br/>proxy.ts"]
    end

    subgraph "API Gateway — proxy.ts"
        WAF["WAF Rules"]
        Rate_Limit["Rate Limiting"]
        Bot_Detect["Bot Detection"]
        IP_Reputation["IP Reputation"]
        Device_FP["Device Fingerprinting"]
        Session_Anomaly["Session Anomaly"]
    end

    subgraph "Service Layer — 10 Domains"
        Auth_Svc["Auth Service"]
        Product_Svc["Product Service"]
        Order_Svc["Order Service"]
        Inventory_Svc["Inventory Service"]
        Payment_Svc["Payment Service"]
        Vendor_Svc["Vendor Service"]
        CRM_Svc["CRM Service"]
        SaaS_Svc["SaaS / Tenant Service"]
        AI_Svc["AI Engine Service"]
        Support_Svc["Support Service"]
    end

    subgraph "Event Bus"
        EventBus["Event Bus<br/>pub/sub + replay + DLQ"]
        EventStore["Event Store<br/>10K events"]
        DLQ["Dead Letter Queue"]
    end

    subgraph "Cache Layer"
        Products_Cache["Products Cache<br/>5min / 500 entries"]
        Categories_Cache["Categories Cache<br/>15min / 100 entries"]
        Settings_Cache["Settings Cache<br/>30min / 50 entries"]
        SEO_Cache["SEO Cache<br/>60min / 200 entries"]
        API_Cache["API Cache<br/>1min / 300 entries"]
        General_Cache["General Cache<br/>5min / 500 entries"]
    end

    subgraph "Data Layer"
        Prisma["Prisma ORM"]
        SQLite["SQLite<br/>(dev)"]
        PostgreSQL["PostgreSQL<br/>(prod)"]
        ReadReplica["Read Replica"]
    end

    subgraph "External Integrations"
        Stripe["Stripe"]
        bKash["bKash"]
        Nagad["Nagad"]
        SSLCommerz["SSLCommerz"]
        PayPal["PayPal"]
        Pathao["Pathao"]
        RedX["RedX"]
        Steadfast["Steadfast"]
        S3["S3 / MinIO"]
    end

    subgraph "Observability Stack"
        Tracer["Tracer<br/>OpenTelemetry"]
        Metrics["Metrics Collector<br/>Counter/Gauge/Histogram"]
        ErrorTracker["Error Tracker<br/>Fingerprint + Group"]
        Logger["Structured Logger<br/>Leveled + Contextual"]
    end

    subgraph "Plugin System"
        PluginEngine["Plugin Engine<br/>Sandbox + Hooks"]
        PluginStore["Plugin Store<br/>Registry + Install"]
        PluginHooks["Plugin Hooks<br/>Lifecycle Events"]
    end

    subgraph "Infrastructure"
        Docker["Docker<br/>Multi-stage Build"]
        K8s["Kubernetes<br/>EKS 1.29"]
        Helm["Helm Charts"]
        Terraform["Terraform<br/>IaC"]
        GitHubActions["GitHub Actions<br/>CI/CD"]
    end

    %% Client → CDN → LB → Frontend
    Browser --> CloudFront
    Mobile --> CloudFront
    POS --> CloudFront
    API_Client --> CloudFront
    CloudFront --> Nginx
    Nginx --> SSR
    Nginx --> CSR
    Nginx --> API_Routes

    %% Frontend → Gateway → Services
    API_Routes --> Middleware
    Middleware --> WAF
    WAF --> Rate_Limit
    Rate_Limit --> Bot_Detect
    Bot_Detect --> IP_Reputation
    IP_Reputation --> Device_FP
    Device_FP --> Session_Anomaly
    Session_Anomaly --> Auth_Svc
    Session_Anomaly --> Product_Svc
    Session_Anomaly --> Order_Svc
    Session_Anomaly --> Inventory_Svc
    Session_Anomaly --> Payment_Svc
    Session_Anomaly --> Vendor_Svc
    Session_Anomaly --> CRM_Svc
    Session_Anomaly --> SaaS_Svc
    Session_Anomaly --> AI_Svc
    Session_Anomaly --> Support_Svc

    %% Services → Event Bus
    Auth_Svc --> EventBus
    Product_Svc --> EventBus
    Order_Svc --> EventBus
    Inventory_Svc --> EventBus
    Payment_Svc --> EventBus
    Vendor_Svc --> EventBus
    CRM_Svc --> EventBus
    SaaS_Svc --> EventBus
    AI_Svc --> EventBus
    Support_Svc --> EventBus
    EventBus --> EventStore
    EventBus --> DLQ

    %% Services → Cache → Data
    Product_Svc --> Products_Cache
    Product_Svc --> Categories_Cache
    SaaS_Svc --> Settings_Cache
    Product_Svc --> SEO_Cache
    API_Routes --> API_Cache
    Auth_Svc --> General_Cache

    Products_Cache --> Prisma
    Categories_Cache --> Prisma
    Settings_Cache --> Prisma
    Prisma --> SQLite
    Prisma --> PostgreSQL
    PostgreSQL --> ReadReplica

    %% Services → External
    Payment_Svc --> Stripe
    Payment_Svc --> bKash
    Payment_Svc --> Nagad
    Payment_Svc --> SSLCommerz
    Payment_Svc --> PayPal
    Order_Svc --> Pathao
    Order_Svc --> RedX
    Order_Svc --> Steadfast
    Product_Svc --> S3

    %% Observability (cross-cutting)
    Auth_Svc -.-> Tracer
    Product_Svc -.-> Metrics
    Order_Svc -.-> ErrorTracker
    Payment_Svc -.-> Logger

    %% Plugin System
    PluginEngine --> EventBus
    PluginEngine --> PluginStore
    PluginEngine --> PluginHooks
    PluginHooks --> Product_Svc
    PluginHooks --> Order_Svc
```

---

## Layer Breakdown

### 1. Frontend Layer

The frontend is built on **Next.js 15** with the App Router, supporting both **Server-Side Rendering (SSR)** and **Client-Side Rendering (CSR)**.

```mermaid
graph LR
    subgraph "Next.js App Router"
        SSR["SSR Pages<br/>/shop, /product/:slug<br/>/admin/*"]
        CSR["CSR Components<br/>CartDrawer, SearchModal<br/>AuthModal"]
        API_Routes["API Routes<br/>/api/*"]
        Middleware["Middleware<br/>proxy.ts"]
    end

    subgraph "State Management"
        Zustand["Zustand Stores<br/>cart-store, auth-store<br/>ui-store, wishlist-store"]
        Server_State["Server State<br/>React Query / SWR<br/>Cache Layer"]
    end

    subgraph "UI Components"
        Shadcn["shadcn/ui<br/>40+ components"]
        Storefront["Storefront Components<br/>15+ components"]
        Admin["Admin Components<br/>45+ components"]
    end
```

| Aspect | Detail |
|--------|--------|
| **Framework** | Next.js 15 with App Router |
| **Rendering** | SSR for SEO pages, CSR for interactive components |
| **State Management** | Zustand (4 stores) |
| **UI Library** | shadcn/ui (40+ components) |
| **Styling** | Tailwind CSS 4 |
| **Admin** | 45+ admin components across 40+ sections |
| **Storefront** | 15+ storefront components |

### 2. API Gateway Layer

The `proxy.ts` middleware acts as the API gateway, implementing **zero-trust security** at the edge.

```mermaid
graph TD
    Request["Incoming Request"] --> Redirect["URL Redirects"]
    Redirect --> WAF_Check["WAF Pattern Check"]
    WAF_Check -->|Blocked| Block_403["403 Forbidden"]
    WAF_Check -->|Clean| Bot_Check["Bot Detection"]
    Bot_Check -->|Bot| Challenge["Challenge / Block"]
    Bot_Check -->|Human| IP_Check["IP Reputation Check"]
    IP_Check -->|Blacklisted| Block_IP["Block IP"]
    IP_Check -->|Clean| Rate_Limit_Check["Rate Limiting"]
    Rate_Limit_Check -->|Exceeded| Rate_429["429 Too Many Requests"]
    Rate_Limit_Check -->|OK| Device_FP["Device Fingerprinting"]
    Device_FP --> Session_Check["Session Anomaly Detection"]
    Session_Check -->|Anomaly| Require_2FA["Require 2FA"]
    Session_Check -->|OK| Trust_Score["Calculate Trust Score"]
    Trust_Score --> Route["Route to Handler"]
```

| Feature | Implementation |
|---------|---------------|
| **WAF** | SQL injection, XSS, path traversal, command injection patterns |
| **Rate Limiting** | 4 tiers: auth (5/15min), login (10/15min), API (60/min), default (10/min) |
| **Bot Detection** | Headless browser detection, known bot user-agents, request pattern analysis |
| **IP Reputation** | Blacklist/whitelist, auto-blacklist on abuse, VPN/proxy detection |
| **Device Fingerprinting** | Browser, OS, headless detection, trust scoring |
| **Session Anomaly** | Geo-velocity, concurrent sessions, trust level degradation |
| **Trust Score** | 0-100 scale, tiers: untrusted/public/authenticated/admin |

### 3. Service Layer

10 domain services, each encapsulating business logic for its bounded context:

```mermaid
graph TB
    subgraph "Commerce Core"
        Auth["Auth Service<br/>NextAuth + JWT + 2FA"]
        Product["Product Service<br/>CRUD + Search + SEO"]
        Order["Order Service<br/>Lifecycle + Fulfillment"]
        Inventory["Inventory Service<br/>Stock + Warehouses + WMS"]
        Payment["Payment Service<br/>6 Gateways + Refunds"]
    end

    subgraph "Business Extensions"
        Vendor["Vendor Service<br/>Marketplace + Payouts"]
        CRM["CRM Service<br/>Leads + Deals + Contacts"]
        Support["Support Service<br/>Tickets + Chat + KB"]
    end

    subgraph "Platform Services"
        SaaS["SaaS Service<br/>Tenants + Subscriptions + Billing"]
        AI["AI Engine<br/>Forecast + SEO + Copilot"]
    end

    Auth --> Order
    Product --> Inventory
    Order --> Payment
    Order --> Inventory
    Vendor --> Product
    Vendor --> Order
    CRM --> Auth
    SaaS --> Auth
    SaaS --> Payment
    AI --> Product
    AI --> Order
```

| Service | Key Responsibilities | API Prefix |
|---------|---------------------|------------|
| **Auth** | Authentication, authorization, 2FA, session management | `/api/auth/*` |
| **Product** | Product CRUD, categories, brands, search, SEO | `/api/products/*`, `/api/categories/*`, `/api/brands/*` |
| **Order** | Order lifecycle, shipping, tracking | `/api/orders/*`, `/api/shipping/*` |
| **Inventory** | Stock management, warehouses, adjustments, WMS, purchase orders | `/api/inventory/*`, `/api/wms/*` |
| **Payment** | Payment processing, refunds, multi-gateway | `/api/payments/*`, `/api/billing/*` |
| **Vendor** | Vendor management, approvals, earnings, payouts | `/api/vendors/*` |
| **CRM** | Leads, deals, contacts, tasks, communications | `/api/crm/*` |
| **SaaS** | Multi-tenant, subscriptions, plans, webhooks | `/api/saas/*` |
| **AI** | Sales forecast, SEO, product descriptions, copilot | `/api/ai/*`, `/api/copilot/*` |
| **Support** | Tickets, chat, knowledge base, FAQ | `/api/support/*` |

### 4. Event Bus Layer

The internal event bus provides **asynchronous, decoupled communication** between services:

```mermaid
graph LR
    subgraph "Producers"
        P1["Order Service"]
        P2["Product Service"]
        P3["Payment Service"]
        P4["Auth Service"]
        P5["Inventory Service"]
        P6["Vendor Service"]
        P7["SaaS Service"]
        P8["CRM Service"]
    end

    subgraph "Event Bus"
        EB["EventBus Singleton"]
        MW["Middleware Chain"]
        ES["Event Store<br/>10K max"]
        DLQ["Dead Letter Queue<br/>1K max"]
    end

    subgraph "Consumers"
        C1["Notification Handler"]
        C2["Cache Invalidation"]
        C3["Webhook Dispatcher"]
        C4["Inventory Update"]
        C5["Analytics Collector"]
        C6["Audit Logger"]
    end

    P1 --> EB
    P2 --> EB
    P3 --> EB
    P4 --> EB
    P5 --> EB
    P6 --> EB
    P7 --> EB
    P8 --> EB

    EB --> MW
    MW --> ES
    MW --> C1
    MW --> C2
    MW --> C3
    MW --> C4
    MW --> C5
    MW --> C6
    EB --> DLQ
```

| Feature | Detail |
|---------|--------|
| **Event Types** | 35+ typed domain events |
| **Handler Registration** | Priority-based, with configurable retry count and delay |
| **Retry Logic** | Exponential backoff (1s → 2s → 4s) |
| **Dead Letter Queue** | Failed events after all retries; up to 1000 entries |
| **Event Replay** | Replay by event type, time range, or handler ID |
| **Middleware** | Global middleware chain for event transformation/filtering |
| **Metrics** | Published, processed, failed, retries, DLQ count, processing time |

### 5. Data Layer

```mermaid
graph TB
    subgraph "ORM Layer"
        Prisma["Prisma Client<br/>Type-safe queries"]
        Migrations["Prisma Migrate<br/>Schema evolution"]
    end

    subgraph "Databases"
        SQLite["SQLite<br/>Development<br/>Single file"]
        PostgreSQL["PostgreSQL 16<br/>Production<br/>Multi-AZ RDS"]
        ReadReplica["Read Replica<br/>Offload reads"]
    end

    subgraph "Connection Management"
        Pool["Connection Pool<br/>20 connections<br/>10s timeout"]
    end

    Prisma --> Pool
    Pool --> SQLite
    Pool --> PostgreSQL
    PostgreSQL --> ReadReplica
```

| Aspect | Detail |
|--------|--------|
| **ORM** | Prisma Client with type-safe queries |
| **Dev Database** | SQLite (single file, zero config) |
| **Prod Database** | PostgreSQL 16 on AWS RDS (Multi-AZ) |
| **Connection Pool** | 20 connections, 10s pool timeout |
| **Read Replicas** | 2 replicas (US), 1 replica (EU/AP) |
| **Models** | 150+ Prisma models across 10 domains |

### 6. Cache Layer

```mermaid
graph LR
    subgraph "In-Memory Cache"
        PC["Products<br/>5min TTL<br/>500 max"]
        CC["Categories<br/>15min TTL<br/>100 max"]
        SC["Settings<br/>30min TTL<br/>50 max"]
        BC["Brands<br/>15min TTL<br/>100 max"]
        BLC["Blog<br/>10min TTL<br/>200 max"]
        AC["API<br/>1min TTL<br/>300 max"]
        SEC["SEO<br/>60min TTL<br/>200 max"]
        GC["General<br/>5min TTL<br/>500 max"]
    end

    subgraph "Cache Features"
        TTL["TTL-based Expiry"]
        LRU["LRU Eviction"]
        Pattern["Pattern Invalidation<br/>Wildcard *"]
        Stats["Cache Stats<br/>Hit rate / Misses"]
    end

    subgraph "Redis (Production)"
        Redis["Redis 7<br/>ElastiCache<br/>512MB - 2GB"]
        PubSub["Pub/Sub<br/>Cross-instance invalidation"]
    end
```

| Cache | TTL | Max Entries | Cleanup |
|-------|-----|-------------|---------|
| Products | 5 min | 500 | 2 min |
| Categories | 15 min | 100 | 5 min |
| Settings | 30 min | 50 | 10 min |
| Brands | 15 min | 100 | 5 min |
| Blog | 10 min | 200 | 5 min |
| API Response | 1 min | 300 | 30 sec |
| SEO | 60 min | 200 | 15 min |
| General | 5 min | 500 | 60 sec |

### 7. External Integrations

```mermaid
graph TB
    subgraph "Payment Gateways"
        Stripe["Stripe<br/>Cards, Int'l"]
        bKash["bKash<br/>BD Mobile"]
        Nagad["Nagad<br/>BD Mobile"]
        SSLCommerz["SSLCommerz<br/>BD Gateway"]
        PayPal["PayPal<br/>Global"]
    end

    subgraph "Shipping Carriers"
        Pathao["Pathao<br/>BD Courier"]
        RedX["RedX<br/>BD Logistics"]
        Steadfast["Steadfast<br/>BD Delivery"]
    end

    subgraph "Cloud Services"
        S3["S3 / MinIO<br/>Media Storage"]
        CloudFront_Ext["CloudFront<br/>CDN"]
        SES["SES / SMTP<br/>Email"]
    end

    Payment_Svc["Payment Service"] --> Stripe
    Payment_Svc --> bKash
    Payment_Svc --> Nagad
    Payment_Svc --> SSLCommerz
    Payment_Svc --> PayPal

    Shipping_Svc["Shipping Service"] --> Pathao
    Shipping_Svc --> RedX
    Shipping_Svc --> Steadfast

    App["Application"] --> S3
    App --> CloudFront_Ext
    App --> SES
```

### 8. Observability Stack

```mermaid
graph TB
    subgraph "Observability Singleton"
        Tracer["Tracer<br/>OpenTelemetry-compatible"]
        Metrics_Collector["Metrics Collector<br/>Counter/Gauge/Histogram/Summary"]
        Error_Tracker["Error Tracker<br/>Fingerprint + Group"]
        Structured_Logger["Structured Logger<br/>5 levels + Context"]
    end

    subgraph "Instrumentation"
        API_Metrics["API Response Time"]
        Trace_Ops["Operation Tracing"]
        Error_Capture["Error Capture"]
        Log_Entries["Contextual Logging"]
    end

    subgraph "Health Status"
        Health["Health Check<br/>healthy / degraded / unhealthy"]
        Active_Traces["Active Traces"]
        Unresolved_Errors["Unresolved Errors"]
        Slow_Spans["Slow Spans > 1s"]
    end

    Tracer --> API_Metrics
    Metrics_Collector --> Trace_Ops
    Error_Tracker --> Error_Capture
    Structured_Logger --> Log_Entries

    Tracer --> Health
    Error_Tracker --> Unresolved_Errors
    Tracer --> Slow_Spans
```

| Component | Key Features |
|-----------|-------------|
| **Tracer** | Span creation, parent context, tags, logs, slow span detection |
| **Metrics** | Counter, gauge, histogram, summary, percentile calculations (p50/p95/p99) |
| **Error Tracker** | Error fingerprinting, grouping, deduplication, resolution tracking |
| **Logger** | 5 levels (debug→fatal), service context, trace ID correlation, 10K buffer |

### 9. Plugin System

```mermaid
graph TB
    subgraph "Plugin Engine"
        Engine["PluginEngine Singleton"]
        Sandbox["Sandboxed Execution"]
        Permissions["Permission System<br/>16 permissions"]
        Lifecycle["Lifecycle Management<br/>5 states"]
    end

    subgraph "Plugin Store"
        Registry["Registry<br/>Discovery + Search"]
        Install["Installation<br/>Download + Activate"]
        License["License Management<br/>Free / Paid / Freemium"]
    end

    subgraph "Hooks & Events"
        Hooks["Hook System<br/>Pre/Post hooks"]
        Plugin_Events["Plugin Events<br/>Publish / Subscribe"]
        Deps["Dependency Resolution<br/>Topological sort"]
    end

    Engine --> Sandbox
    Engine --> Permissions
    Engine --> Lifecycle
    Engine --> Registry
    Engine --> Install
    Engine --> License
    Engine --> Hooks
    Engine --> Plugin_Events
    Engine --> Deps
```

| Feature | Detail |
|---------|--------|
| **Lifecycle States** | uninstalled → installed → activated → deactivated → error |
| **Permissions** | 16 granular permissions (storage, network, UI, hooks, events, DB, cache, tenant, orders, products, customers) |
| **Monetization** | Free, Paid, Freemium tiers |
| **Hooks** | Pre/post operation hooks for extensibility |
| **Dependencies** | Topological sort for load ordering |
| **Sandbox** | Isolated execution with permission checks |

### 10. Infrastructure

```mermaid
graph TB
    subgraph "Development"
        Dev_Compose["Docker Compose<br/>web + redis + postgres + nginx"]
        SQLite_Dev["SQLite<br/>Zero-config DB"]
    end

    subgraph "Containerization"
        Dockerfile["Multi-stage Dockerfile<br/>4 stages: deps → builder → dev → production"]
        NonRoot["Non-root User<br/>UID 1001"]
    end

    subgraph "Orchestration"
        K8s["Kubernetes EKS 1.29<br/>3-20 replicas + HPA"]
        Helm["Helm Chart<br/>Full config"]
        PDB["Pod Disruption Budget"]
    end

    subgraph "IaC"
        Terraform["Terraform<br/>VPC + EKS + RDS + ElastiCache + S3 + CloudFront"]
    end

    subgraph "CI/CD"
        GH_Actions["GitHub Actions<br/>8-job pipeline"]
        BlueGreen["Blue/Green Deploy"]
        Canary["Canary Deploy<br/>5% → 25% → 50% → 100%"]
    end

    subgraph "Multi-Region"
        US["US East<br/>Primary"]
        EU["EU West<br/>Secondary (GDPR)"]
        AP["AP Southeast<br/>Tertiary"]
    end

    Dockerfile --> K8s
    K8s --> Helm
    Helm --> US
    Helm --> EU
    Helm --> AP
    Terraform --> K8s
    GH_Actions --> BlueGreen
    GH_Actions --> Canary
```

---

## Request Lifecycle

```mermaid
sequenceDiagram
    participant C as Client
    participant CDN as CloudFront
    participant N as Nginx
    participant M as Middleware (proxy.ts)
    participant S as Service Layer
    participant E as Event Bus
    participant DB as Database
    participant Cache as Cache Layer

    C->>CDN: HTTPS Request
    CDN->>N: Forward
    N->>M: Route to Middleware

    M->>M: WAF Pattern Check
    M->>M: Bot Detection
    M->>M: IP Reputation
    M->>M: Rate Limiting
    M->>M: Device Fingerprint
    M->>M: Session Anomaly

    M->>Cache: Check Cache
    alt Cache Hit
        Cache-->>M: Cached Response
        M-->>N: Response
        N-->>CDN: Response
        CDN-->>C: Response
    else Cache Miss
        M->>S: Route to Handler
        S->>DB: Query Database
        DB-->>S: Data
        S->>E: Publish Domain Event
        E->>E: Process Handlers
        S->>Cache: Update Cache
        S-->>M: Response
        M-->>N: Response
        N-->>CDN: Response
        CDN-->>C: Response
    end
```

---

## Cross-Cutting Concerns

### Multi-Tenancy

All data models include a `tenantId` field for tenant isolation. The SaaS service manages tenant lifecycle, and all API routes enforce tenant-scoped queries.

### Error Handling

All errors flow through the observability stack:
1. **Error Tracker** captures and groups errors by fingerprint
2. **Logger** provides contextual logging with trace ID correlation
3. **Metrics** record error rates by service and operation
4. **Event Bus** publishes `system.error` events for cross-service awareness

### Security

Security is enforced at multiple layers (see [SECURITY_ARCHITECTURE.md](./SECURITY_ARCHITECTURE.md)):
- Edge: WAF + Bot Detection + IP Reputation
- Application: Rate Limiting + Device Fingerprinting + Session Anomaly
- Data: Tenant isolation + Encrypted secrets
- API: JWT + 2FA + RBAC

---

## Technology Stack

| Category | Technology | Version |
|----------|-----------|---------|
| **Framework** | Next.js | 15 |
| **Language** | TypeScript | 5.x |
| **Runtime** | Node.js | 20 |
| **ORM** | Prisma | Latest |
| **Database (Dev)** | SQLite | 3 |
| **Database (Prod)** | PostgreSQL | 16 |
| **Cache (In-Memory)** | Custom CacheStore | — |
| **Cache (Prod)** | Redis | 7 |
| **Auth** | NextAuth.js | 4 |
| **UI** | React + shadcn/ui | 19 |
| **Styling** | Tailwind CSS | 4 |
| **State** | Zustand | 5 |
| **Realtime** | Socket.IO | 4 |
| **Container** | Docker | Multi-stage |
| **Orchestration** | Kubernetes (EKS) | 1.29 |
| **IaC** | Terraform | Latest |
| **CI/CD** | GitHub Actions | — |
| **CDN** | CloudFront | — |
| **Package Manager** | Bun / npm | — |
